import { describe, expect, test } from "vitest";

import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { bookingTasks } from "./tasks";

const today = "2027-02-10";
const date = "2027-04-01";

describe("bookingTasks", () => {
  test("asks to follow up a request whose follow-up is due", () => {
    const venue = { name: "Halle 7", city: "Leipzig" };
    const option = buildBookingOption({
      date,
      venue,
      requestedAt: "2027-02-01",
      followUpOn: "2027-02-08",
    });

    const tasks = bookingTasks([option], today);

    expect(tasks).toStrictEqual([
      {
        id: `followUp:${option.id}`,
        kind: "followUp",
        venue: "Halle 7",
        dueDate: "2027-02-08",
        level: "overdue",
        gig: { id: option.id, title: option.title, date, city: "Leipzig" },
      },
    ]);
  });

  test.for([
    { followUpOn: "2027-02-10", level: "soon" },
    { followUpOn: "2027-01-01", level: "overdue" },
  ] as const)("rates a follow-up due on $followUpOn as $level", ({ followUpOn, level }) => {
    const option = buildBookingOption({ date, requestedAt: "2026-12-20", followUpOn });

    const [task] = bookingTasks([option], today);

    expect(task?.level).toBe(level);
  });

  test.for([
    { status: "requested", followUpOn: "2027-02-11" },
    { status: "requested", followUpOn: null },
    { status: "pending", followUpOn: "2027-02-08" },
  ] as const)("leaves a $status gig with follow-up $followUpOn alone", ({ status, followUpOn }) => {
    const option = buildBookingOption({ date, status, requestedAt: "2027-02-01", followUpOn });

    const tasks = bookingTasks([option], today);

    expect(tasks).toStrictEqual([]);
  });

  test("asks to tell the venue about a withdrawn request", () => {
    const option = buildBookingOption({ date, status: "declined", outcome: "withdrawn" });

    const tasks = bookingTasks([option], today);

    expect(tasks).toStrictEqual([
      expect.objectContaining({
        id: `tellVenue:${option.id}`,
        kind: "tellVenue",
        dueDate: null,
        level: "soon",
      }),
    ]);
  });

  test.for([
    { outcome: "withdrawn", venueTold: true },
    { outcome: "venueDeclined", venueTold: false },
    { outcome: "noAnswer", venueTold: false },
  ] as const)(
    "asks nothing for an outcome $outcome with the venue told $venueTold",
    ({ outcome, venueTold }) => {
      const option = buildBookingOption({ date, status: "declined", outcome, venueTold });

      const tasks = bookingTasks([option], today);

      expect(tasks).toStrictEqual([]);
    },
  );

  test.for([
    { date: "2027-02-09", asked: false },
    { date: today, asked: true },
  ])("asks to tell the venue about a withdrawn gig on $date: $asked", ({ date: on, asked }) => {
    const option = buildBookingOption({ date: on, status: "declined", outcome: "withdrawn" });

    const tasks = bookingTasks([option], today);

    expect(tasks.length > 0).toBe(asked);
  });

  test("names the band of a request to a band, with the venue's city", () => {
    const option = buildBookingOption({
      date,
      to: "act",
      act: { id: fakeId("act"), name: "Mondfabrik" },
      venue: { name: "Halle 7", city: "Leipzig" },
      status: "declined",
      outcome: "withdrawn",
    });

    const [task] = bookingTasks([option], today);

    expect(task).toMatchObject({ venue: "Mondfabrik", gig: { city: "Leipzig" } });
  });

  test("names a request without a venue by its title", () => {
    const option = buildBookingOption({
      date,
      venue: null,
      status: "declined",
      outcome: "withdrawn",
    });

    const [task] = bookingTasks([option], today);

    expect(task?.venue).toBe(option.title);
  });
});
