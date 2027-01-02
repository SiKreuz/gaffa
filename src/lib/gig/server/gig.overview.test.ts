import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { currentDay } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import {
  buildDealInput,
  buildGigBasicsInput,
  buildSongInput,
  buildTourInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { createSong, updateSetlist } from "#lib/song/server/song.service.js";
import { fakeId } from "#lib/testing/ids.js";
import { createTour } from "#lib/tour/server/tour.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { updateBasics, updateTimetable } from "./gig.service";
import { listGigs } from "./gigOverview.service";
import { answerGig } from "./rsvp.service";

const settings = { petrolPrice: 1.8, dieselPrice: 1.7 };
const userId = fakeId("user");

describe("gig overview", () => {
  test("names the tour of a tour stop", async ({ db, insertGig }) => {
    const tourInput = buildTourInput();
    const tourId = await createTour(db, tourInput);
    const { id, ...basics } = await insertGig();
    await updateBasics(db, id, buildGigBasicsInput({ ...basics, tourId }));

    const [gig] = await listGigs(db, settings, userId);

    expect(gig?.tour).toStrictEqual({ id: tourId, name: tourInput.name });
  });

  test("lists gigs by date as summaries with get-in and show time", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const venue = await insertVenue();
    const late = await insertGig({ date: "2027-05-01" });
    const early = await insertGig({ date: "2027-01-01", venueId: venue.id, answerBy: null });
    await updateTimetable(db, early.id, [
      { kind: "departure", start: "13:00", end: "", label: "", fixed: false },
      { kind: "getin", start: "16:30", end: "", label: "", fixed: true },
      { kind: "show", start: "21:00", end: "", label: "", fixed: false },
    ]);

    const gigs = await listGigs(db, settings, userId);

    expect(gigs.map((gig) => gig.id)).toStrictEqual([early.id, late.id]);
    expect(gigs[0]).toStrictEqual({
      id: early.id,
      title: early.title,
      date: early.date,
      openUntil: null,
      status: early.status,
      answerBy: null,
      requestedAt: null,
      followUpOn: null,
      settled: false,
      type: "club",
      venue: { name: venue.name, city: venue.city },
      tour: null,
      departure: "13:00",
      getIn: "16:30",
      showTime: "21:00",
      hasSetlist: false,
      tripKm: null,
      net: null,
      tasks: null,
      myRsvp: null,
      answers: { yes: 0, total: 0 },
    });
  });

  test("takes the first timed get-in and show, like the gig page", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateTimetable(db, id, [
      { kind: "getin", start: "", end: "", label: "", fixed: false },
      { kind: "show", start: "", end: "", label: "", fixed: false },
      { kind: "getin", start: "17:00", end: "", label: "", fixed: false },
      { kind: "show", start: "21:00", end: "", label: "", fixed: false },
    ]);

    const [gig] = await listGigs(db, settings, userId);

    expect({ getIn: gig?.getIn, showTime: gig?.showTime }).toStrictEqual({
      getIn: "17:00",
      showTime: "21:00",
    });
  });

  test("adds the round trip and the net estimate to the overview", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: 600 }));
    await updateTravel(db, id, buildTravelInput({ distanceKm: 100, tolls: 10, carIds: [] }));

    const [gig] = await listGigs(db, settings, userId);

    expect(gig).toMatchObject({ tripKm: 200, net: 590 });
  });

  test("adds the answer-by date to the overview", async ({ db, insertGig }) => {
    const answerBy = currentDay()
      .add({ days: faker.number.int({ min: 1, max: 365 }) })
      .toString();
    await insertGig({ date: "2099-12-31", answerBy });

    const [gig] = await listGigs(db, settings, userId);

    expect(gig?.answerBy).toBe(answerBy);
  });

  test("marks gigs with a setlist in the overview", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    expect((await listGigs(db, settings, userId))[0]?.hasSetlist).toBe(false);

    const songId = await createSong(db, buildSongInput());

    await updateSetlist(db, id, { entries: [{ kind: "song", songId }] });
    const [gig] = await listGigs(db, settings, userId);

    assert(gig);

    expect(gig.hasSetlist).toBe(true);
  });

  test("does not count a setlist of transitions only", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateSetlist(db, id, { entries: [{ kind: "transition", text: faker.lorem.words() }] });

    const [gig] = await listGigs(db, settings, userId);

    expect(gig?.hasSetlist).toBe(false);
  });

  test("adds the viewer's own answer to the overview", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const me = await insertUser();
    const other = await insertUser();
    await answerGig(db, { gigId: id, userId: other.id, answer: "no" });
    await answerGig(db, { gigId: id, userId: me.id, answer: "yes" });

    const [gig] = await listGigs(db, settings, me.id);

    expect(gig?.myRsvp).toBe("yes");
  });

  test("counts the yes answers against all members", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const [first, second] = [await insertUser(), await insertUser()];
    await insertUser();
    await answerGig(db, { gigId: id, userId: first.id, answer: "yes" });
    await answerGig(db, { gigId: id, userId: second.id, answer: "no" });

    const [gig] = await listGigs(db, settings, first.id);

    expect(gig?.answers).toStrictEqual({ yes: 1, total: 3 });
  });

  test("leaves out the yes of a member who is crew now", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const [member, former] = [await insertUser(), await insertUser()];
    await answerGig(db, { gigId: id, userId: former.id, answer: "yes" });
    await transaction(db, (tx) => tx.orm.User.where({ id: former.id }).updateFirst({ crew: true }));

    const [gig] = await listGigs(db, settings, member.id);

    expect(gig?.answers).toStrictEqual({ yes: 0, total: 1 });
  });
});
