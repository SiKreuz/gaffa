import { assert, describe, expect } from "vitest";

import { buildGigBasicsInput, buildTourInput, test } from "#lib/server/testing.js";
import { createTour } from "#lib/tour/server/tour.service.js";

import { updateBasics, updateTimetable } from "./gig.service";
import { listCalendarGigs } from "./gigCalendar.service";
import { deleteGig } from "./gigDelete.service";
import { answerGig } from "./rsvp.service";

describe("calendar gigs", () => {
  test("lists a gig with its venue and timetable in time order", async ({
    db,
    insertGig,
    insertVenue,
    insertUser,
  }) => {
    const user = await insertUser();
    const venue = await insertVenue();
    const gig = await insertGig({ venueId: venue.id, status: "pending" });
    await answerGig(db, { gigId: gig.id, userId: user.id, answer: "yes" });
    await updateTimetable(db, gig.id, [
      { kind: "show", start: "21:30", end: "23:00", label: "", fixed: false },
      { kind: "getin", start: "16:00", end: "", label: "", fixed: true },
    ]);

    const [event] = await listCalendarGigs(db, user.id);

    expect(event).toStrictEqual({
      id: gig.id,
      title: gig.title,
      date: gig.date,
      status: "pending",
      tour: null,
      venue: {
        name: venue.name,
        address: venue.address,
        postalCode: venue.postalCode,
        city: venue.city,
      },
      timetable: [
        { kind: "getin", start: "16:00", end: "", label: "" },
        { kind: "show", start: "21:30", end: "23:00", label: "" },
      ],
      rsvps: [{ userId: user.id, answer: "yes" }],
    });
  });

  test("carries every member's answer to the gig", async ({ db, insertGig, insertUser }) => {
    const [user, declined, open] = [await insertUser(), await insertUser(), await insertUser()];
    const gig = await insertGig();
    await answerGig(db, { gigId: gig.id, userId: user.id, answer: "yes" });
    await answerGig(db, { gigId: gig.id, userId: declined.id, answer: "no" });

    const [event] = await listCalendarGigs(db, user.id);

    assert(event);

    expect(event.rsvps).toHaveLength(2);
    expect(event.rsvps).toContainEqual({ userId: user.id, answer: "yes" });
    expect(event.rsvps).toContainEqual({ userId: declined.id, answer: "no" });
    expect(event.rsvps.map((rsvp) => rsvp.userId)).not.toContain(open.id);
  });

  test("numbers a tour stop by date within its whole tour", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const user = await insertUser();
    const tourInput = buildTourInput();
    const tourId = await createTour(db, tourInput);
    const late = await insertGig({ date: "2027-03-02" });
    const early = await insertGig({ date: "2027-03-01" });
    for (const { id, ...basics } of [late, early]) {
      await updateBasics(db, id, buildGigBasicsInput({ ...basics, tourId }));
    }
    await answerGig(db, { gigId: late.id, userId: user.id, answer: "yes" });

    const [stop] = await listCalendarGigs(db, user.id);

    assert(stop);

    expect(stop.tour).toStrictEqual({ name: tourInput.name, position: 2, count: 2 });
  });

  test("holds only the gigs the user said yes to", async ({ db, insertGig, insertUser }) => {
    const user = await insertUser();
    const other = await insertUser();
    const yes = await insertGig();
    const no = await insertGig();
    const othersYes = await insertGig();
    await insertGig();
    await answerGig(db, { gigId: yes.id, userId: user.id, answer: "yes" });
    await answerGig(db, { gigId: no.id, userId: user.id, answer: "no" });
    await answerGig(db, { gigId: othersYes.id, userId: other.id, answer: "yes" });

    const events = await listCalendarGigs(db, user.id);

    expect(events.map((event) => event.id)).toStrictEqual([yes.id]);
  });

  test("leaves out deleted gigs", async ({ db, insertGig, insertUser, root }) => {
    const user = await insertUser();
    const kept = await insertGig();
    const removed = await insertGig();
    for (const gig of [kept, removed]) {
      await answerGig(db, { gigId: gig.id, userId: user.id, answer: "yes" });
    }

    await deleteGig(db, root, removed.id);
    const events = await listCalendarGigs(db, user.id);

    expect(events.map((event) => event.id)).toStrictEqual([kept.id]);
  });
});
