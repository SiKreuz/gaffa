import { describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { linkContact } from "#lib/gig/server/gigContact.service.js";
import { answerGig } from "#lib/gig/server/rsvp.service.js";
import { toDay } from "#lib/server/clock.js";
import { buildDealInput, buildTravelInput, test } from "#lib/server/testing.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { countDueFollowUps, listOptions, listSameDateOptions } from "./booking.service";
import { listBookingTasks } from "./bookingTasks.service";
import { closeRequest, markVenueTold } from "./request.service";
import { confirmOffer } from "./venueYes.service";

const settings = { petrolPrice: 1.8, dieselPrice: 1.7 };
const today = "2027-02-10";
const day = toDay(today);

describe("booking service", () => {
  test("lists a request with its venue, contact, figures and answers", async ({
    db,
    insertGig,
    insertVenue,
    insertContact,
    insertUser,
  }) => {
    const venue = await insertVenue();
    const contact = await insertContact({ venueId: venue.id });
    const [yes, open] = [await insertUser(), await insertUser()];
    const { id, title } = await insertGig({
      status: "requested",
      date: "2027-03-14",
      venueId: venue.id,
      requestedAt: "2027-02-01",
      followUpOn: "2027-02-08",
    });
    await linkContact(db, id, { contactId: contact.id, roles: ["booker"] });
    await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: 600 }));
    await updateTravel(db, id, buildTravelInput({ distanceKm: 100, tolls: 10, carIds: [] }));
    await answerGig(db, { gigId: id, userId: yes.id, answer: "yes" });

    const [option] = await listOptions(db, settings, day);

    expect(option).toStrictEqual({
      id,
      title,
      date: "2027-03-14",
      openUntil: null,
      status: "requested",
      venue: { name: venue.name, city: venue.city },
      to: "venue",
      act: null,
      festival: null,
      contact: contact.name,
      requestedAt: "2027-02-01",
      followUpOn: "2027-02-08",
      venueAcceptedAt: null,
      answerBy: null,
      outcome: null,
      note: null,
      venueTold: false,
      availability: { yes: 1, answered: 1, total: 2, open: [open.name], out: [] },
      rsvps: [{ userId: yes.id, answer: "yes", answeredBy: null }],
      dealType: "fixedFee",
      fee: 600,
      net: 590,
      tripKm: 200,
      engineerOpen: true,
      houseEngineer: false,
    });
  });

  test("lists open options, upcoming confirmed gigs and closed requests only", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const user = await insertUser();
    const offer = await insertGig({ status: "pending", date: "2027-03-01" });
    const confirmed = await insertGig({ status: "confirmed", date: "2027-03-02" });
    const closed = await insertGig({ status: "requested", date: "2027-03-03" });
    await closeRequest(db, { id: closed.id, outcome: "withdrawn", note: "", userId: user.id });
    await insertGig({ status: "confirmed", date: "2027-01-01" });
    await insertGig({ status: "declined", date: "2027-03-04" });
    await insertGig({ status: "cancelled", date: "2027-03-05" });

    const options = await listOptions(db, settings, day);

    expect(options.map((option) => option.id)).toStrictEqual([offer.id, confirmed.id, closed.id]);
    expect(options[2]?.outcome).toBe("withdrawn");
  });

  test("lists a request whose date passed without an answer", async ({ db, insertGig }) => {
    const passed = await insertGig({ status: "requested", date: "2027-02-09" });
    await insertGig({ status: "pending", date: "2027-02-09" });

    const options = await listOptions(db, settings, day);

    expect(options.map((option) => option.id)).toStrictEqual([passed.id]);
  });

  test("counts the requests whose follow-up is due", async ({ db, insertGig }) => {
    const requestedAt = "2027-02-01";
    await insertGig({ status: "requested", date: "2027-03-14", requestedAt, followUpOn: today });
    await insertGig({
      status: "requested",
      date: "2027-03-14",
      requestedAt,
      followUpOn: "2027-02-11",
    });
    await insertGig({ status: "pending", date: "2027-03-14", requestedAt, followUpOn: today });

    await insertGig({
      status: "requested",
      date: "2027-03-14",
      requestedAt: "2027-01-01",
      followUpOn: today,
    });

    await insertGig({
      status: "requested",
      date: "2027-02-09",
      requestedAt,
      followUpOn: "2027-02-01",
    });

    const due = await countDueFollowUps(db, day);

    expect(due).toBe(2);
  });

  test("lists the other open options on a request's date", async ({ db, insertGig }) => {
    const { id, status, date } = await insertGig({ status: "requested", date: "2027-03-14" });
    const other = await insertGig({ status: "pending", date: "2027-03-14" });
    await insertGig({ status: "requested", date: "2027-03-15" });

    const options = await listSameDateOptions(
      db,
      settings,
      {
        id,
        basics: { date, openUntil: null, festivalId: null, status },
      },
      day,
    );

    expect(options.map((option) => option.id)).toStrictEqual([other.id]);
  });

  test("lists no other options for a confirmed gig", async ({ db, insertGig }) => {
    const { id, status, date } = await insertGig({ status: "confirmed", date: "2027-03-14" });
    await insertGig({ status: "requested", date: "2027-03-14" });

    const options = await listSameDateOptions(
      db,
      settings,
      {
        id,
        basics: { date, openUntil: null, festivalId: null, status },
      },
      day,
    );

    expect(options).toStrictEqual([]);
  });

  test("lists the due follow-ups and the venues still to tell as tasks", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const user = await insertUser();
    const due = await insertGig({
      status: "requested",
      date: "2027-04-01",
      requestedAt: "2027-02-01",
      followUpOn: "2027-02-08",
    });
    const withdrawn = await insertGig({ status: "requested", date: "2027-04-02" });
    const told = await insertGig({ status: "requested", date: "2027-04-03" });
    await insertGig({ status: "requested", date: "2027-04-04", followUpOn: "2027-02-20" });
    for (const { id } of [withdrawn, told]) {
      await closeRequest(db, { id, outcome: "withdrawn", note: "", userId: user.id });
    }
    await markVenueTold(db, told.id);

    const tasks = await listBookingTasks(db, settings, day);

    expect(tasks.map(({ kind, gig }) => [kind, gig.id])).toStrictEqual([
      ["followUp", due.id],
      ["tellVenue", withdrawn.id],
    ]);
  });

  test("lists a withdrawn offer that never was a request among the closed and as a task", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const user = await insertUser();
    const date = "2027-04-01";
    const offer = await insertGig({ status: "pending", date, requestedAt: null });
    const kept = await insertGig({ status: "pending", date });
    const withdraw = [offer.id];
    await confirmOffer(db, {
      id: kept.id,
      withdraw,
      userId: user.id,
      reason: "",
      today: day,
    });

    const [options, tasks] = await Promise.all([
      listOptions(db, settings, day),
      listBookingTasks(db, settings, day),
    ]);

    expect(options.find((option) => option.id === offer.id)?.outcome).toBe("withdrawn");
    expect(tasks.map(({ kind, gig }) => [kind, gig.id])).toStrictEqual([["tellVenue", offer.id]]);
  });
});
