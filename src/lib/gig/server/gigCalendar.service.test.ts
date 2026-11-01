import { assert, describe, expect } from "vitest";

import { buildGigBasicsInput, buildTourInput, test } from "#lib/server/testing.js";
import { createTour } from "#lib/tour/server/tour.service.js";

import { deleteGig, updateBasics, updateTimetable } from "./gig.service";
import { listCalendarGigs } from "./gigCalendar.service";

describe("calendar gigs", () => {
  test("lists a gig with its venue and timetable in order", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const venue = await insertVenue();
    const gig = await insertGig({ venueId: venue.id, status: "option" });
    await updateTimetable(db, gig.id, [
      { kind: "getin", start: "16:00", end: "", label: "", fixed: true },
      { kind: "show", start: "21:30", end: "23:00", label: "", fixed: false },
    ]);

    const [event] = await listCalendarGigs(db);

    expect(event).toStrictEqual({
      id: gig.id,
      title: gig.title,
      date: gig.date,
      status: "option",
      tour: null,
      venue: { name: venue.name, address: venue.address, city: venue.city },
      timetable: [
        { kind: "getin", start: "16:00", end: "", label: "" },
        { kind: "show", start: "21:30", end: "23:00", label: "" },
      ],
    });
  });

  test("numbers a tour stop by date within its tour", async ({ db, insertGig }) => {
    const tourInput = buildTourInput();
    const tourId = await createTour(db, tourInput);
    const late = await insertGig({ date: "2027-03-02" });
    const early = await insertGig({ date: "2027-03-01" });
    for (const { id, ...basics } of [late, early]) {
      await updateBasics(db, id, buildGigBasicsInput({ ...basics, tourId }));
    }

    const events = await listCalendarGigs(db);
    const stop = events.find((event) => event.id === late.id);

    assert(stop);
    expect(stop.tour).toStrictEqual({ name: tourInput.name, position: 2, count: 2 });
  });

  test("leaves out deleted gigs", async ({ db, insertGig }) => {
    const kept = await insertGig();
    const removed = await insertGig();

    await deleteGig(db, removed.id);
    const events = await listCalendarGigs(db);

    expect(events.map((event) => event.id)).toStrictEqual([kept.id]);
  });
});
