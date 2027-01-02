import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { assignContact } from "#lib/contact/server/contact.service.js";
import { updateDeal } from "#lib/deal/server/deal.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { createGigs } from "#lib/gig/server/gigCreation.service.js";
import type { ContactId, UserId } from "#lib/ids.js";
import { toDay } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { insertFestival } from "#lib/server/festivalTesting.js";
import { buildNewGigInput } from "#lib/server/newGigTesting.js";
import { buildDealInput, buildTechInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { daysFit } from "./festivalYes.service";
import { confirmOffer, venueYes } from "./venueYes.service";

const today = "2027-02-10";
const day = toDay(today);

async function openRequest(db: Db, userId: UserId, contactId: ContactId | null = null) {
  const festival = await insertFestival(db, { startDate: "2027-06-11", endDate: "2027-06-13" });
  if (contactId !== null) {
    await assignContact(db, { owner: { kind: "festival", id: festival.id }, contactId });
  }
  const ids = await createGigs(
    db,
    buildNewGigInput({
      to: "festival",
      type: "festival",
      festivalId: festival.id,
      contactId,
      fee: 900,
    }),
    { userId, today },
  );
  assert(Array.isArray(ids));
  const [id] = ids;
  assert(id !== undefined);
  return { id, festival };
}

describe("a festival saying yes", () => {
  test("fixes the request on the first chosen day and adds an offer per further day", async ({
    db,
    insertUser,
    insertContact,
  }) => {
    const user = await insertUser();
    const contact = await insertContact();
    const { id, festival } = await openRequest(db, user.id, contact.id);
    const days = ["2027-06-11", "2027-06-12"];

    const outcome = await venueYes(db, {
      id,
      next: "offer",
      days,
      withdraw: [],
      userId: user.id,
      today: day,
    });
    const [first, second] = await Promise.all(outcome.accepted.map((gigId) => getGig(db, gigId)));

    expect(outcome.accepted[0]).toBe(id);
    expect(first?.basics).toMatchObject({ date: "2027-06-11", openUntil: null, status: "pending" });
    expect(second?.basics).toMatchObject({
      date: "2027-06-12",
      openUntil: null,
      status: "pending",
      festivalId: festival.id,
      title: first?.basics.title,
    });
    expect(second?.deal).toStrictEqual(first?.deal);
    expect(second?.request?.venueAcceptedAt).toBeInstanceOf(Date);
    expect(second?.contacts).toStrictEqual(first?.contacts);
  });

  test("keeps the house engineer on a further day, but not the picked people", async ({
    db,
    insertUser,
    insertCrew,
  }) => {
    const user = await insertUser();
    const crew = await insertCrew();
    const [house, picked] = [await openRequest(db, user.id), await openRequest(db, user.id)];
    await updateTech(db, house.id, buildTechInput({ houseEngineer: true }));
    await updateTech(db, picked.id, buildTechInput({ soundEngineers: [crew.id] }));
    const accept = {
      next: "offer" as const,
      days: ["2027-06-11", "2027-06-12"],
      withdraw: [],
      userId: user.id,
      today: day,
    };

    const ofHouse = await venueYes(db, { ...accept, id: house.id });
    const ofPicked = await venueYes(db, { ...accept, id: picked.id });
    const gigs = await Promise.all(
      [...ofHouse.accepted, ...ofPicked.accepted].map((gigId) => getGig(db, gigId)),
    );

    expect(gigs.map((gig) => gig?.tech.houseEngineer)).toStrictEqual([true, true, false, false]);
    expect(gigs.map((gig) => gig?.tech.soundEngineers.length)).toStrictEqual([0, 0, 1, 0]);
  });

  test("keeps the presale links on every further day", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { id } = await openRequest(db, user.id);
    const deal = buildDealInput({ dealType: "doorDeal" });
    await updateDeal(db, id, deal);

    const { accepted } = await venueYes(db, {
      id,
      next: "offer",
      days: ["2027-06-11", "2027-06-12"],
      withdraw: [],
      userId: user.id,
      today: day,
    });
    const gigs = await Promise.all(accepted.map((gigId) => getGig(db, gigId)));
    const links = gigs.map((gig) =>
      gig?.deal.presaleLinks.map(({ label, url }) => ({ label, url })),
    );

    expect(links).toStrictEqual([deal.presaleLinks, deal.presaleLinks]);
  });

  test("takes every deal term over to a further day", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { id } = await openRequest(db, user.id);
    const terms = {
      dealType: "doorDeal",
      fee: 900,
      doorPercent: 70,
      costs: 120.5,
      rent: 310,
      deposit: 50,
      ticketPresale: 12,
      ticketDoor: 15,
      expectedAttendance: 180,
      dealNotes: faker.lorem.sentence(),
    } as const;
    await transaction(db, (tx) => tx.orm.Gig.where({ id }).updateFirst(terms));

    const { accepted } = await venueYes(db, {
      id,
      next: "offer",
      days: ["2027-06-11", "2027-06-12"],
      withdraw: [],
      userId: user.id,
      today: day,
    });
    const [, further] = accepted;
    assert(further !== undefined);
    const gig = await getGig(db, further);

    expect(gig?.deal).toMatchObject(terms);
  });

  test.for([
    { name: "no day", days: [] },
    { name: "a day outside the festival", days: ["2027-06-14"] },
  ])("refuses $name for an open-date request", async ({ days }, { db, insertUser }) => {
    const user = await insertUser();
    const { id } = await openRequest(db, user.id);

    const outcome = await venueYes(db, {
      id,
      next: "offer",
      days,
      withdraw: [],
      userId: user.id,
      today: day,
    });
    const gig = await getGig(db, id);

    expect(outcome.result).toBe("notAllowed");
    expect(gig?.basics.status).toBe("requested");
  });

  test("withdraws the listed options on the chosen days only", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const user = await insertUser();
    const { id } = await openRequest(db, user.id);
    const saturday = await insertGig({ status: "requested", date: "2027-06-12" });
    const sunday = await insertGig({ status: "requested", date: "2027-06-13" });
    const withdraw = [saturday.id, sunday.id];

    const outcome = await venueYes(db, {
      id,
      next: "confirm",
      days: ["2027-06-12"],
      withdraw,
      userId: user.id,
      today: day,
    });

    expect(outcome.withdrawn).toStrictEqual([{ id: saturday.id, from: "requested" }]);
  });

  test("withdraws the festival's other days when one day is confirmed", async ({
    db,
    insertUser,
  }) => {
    const user = await insertUser();
    const { id } = await openRequest(db, user.id);
    const days = ["2027-06-11", "2027-06-12"];
    const { accepted } = await venueYes(db, {
      id,
      next: "offer",
      days,
      withdraw: [],
      userId: user.id,
      today: day,
    });
    const [friday, saturday] = accepted;
    assert(friday !== undefined);
    assert(saturday !== undefined);

    const outcome = await confirmOffer(db, {
      id: saturday,
      withdraw: [friday],
      userId: user.id,
      reason: "",
      today: day,
    });
    const gig = await getGig(db, friday);

    expect(outcome.withdrawn).toStrictEqual([{ id: friday, from: "pending" }]);
    expect(gig?.basics.status).toBe("declined");
  });

  test.for([
    { days: ["2027-02-09"], fits: false },
    { days: ["2027-02-10", "2027-02-11"], fits: true },
    { days: ["2027-02-10", "2027-02-10"], fits: false },
  ])("accepts $days of a running festival: $fits", ({ days, fits }) => {
    const running = { date: "2027-02-09", openUntil: "2027-02-11" };

    expect(daysFit(running, days, today)).toBe(fits);
  });
});
