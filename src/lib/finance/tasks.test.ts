import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { financeTasks } from "./tasks";
import type { PlayedGig } from "./tasks";

const today = "2026-11-29";

const played = (overrides: Partial<PlayedGig> = {}): PlayedGig => ({
  id: fakeId("gig"),
  title: faker.music.songName(),
  date: "2026-11-20",
  lastDay: "2026-11-20",
  city: faker.location.city(),
  settled: false,
  tour: null,
  ...overrides,
});

const tour = (settled = false) => ({ id: fakeId("tour"), name: faker.word.noun(), settled });

const kinds = (gigs: PlayedGig[], openTodo = 0) =>
  financeTasks({ gigs, openTodo }, today).map((task) => task.kind);

describe("financeTasks", () => {
  test("asks to settle a gig whose last day has passed", () => {
    const gig = played();

    const [task] = financeTasks({ gigs: [gig], openTodo: 0 }, today);

    expect(task).toMatchObject({
      kind: "settleGig",
      level: "soon",
      gig: { id: gig.id, title: gig.title, date: gig.date, city: gig.city },
    });
  });

  test.for([
    ["a settled gig", { settled: true }],
    ["a gig played today", { date: today, lastDay: today }],
    ["a gig whose festival runs until today", { date: "2026-11-27", lastDay: today }],
    ["a gig played more than 90 days ago", { date: "2026-08-30", lastDay: "2026-08-30" }],
  ] as const)("leaves out %s", ([, overrides]) => {
    expect(kinds([played(overrides)])).toStrictEqual([]);
  });

  test("asks once for a tour after its last gig, not for its gigs", () => {
    const onTour = tour();
    const gigs = [
      played({ tour: onTour, date: "2026-11-20", lastDay: "2026-11-20" }),
      played({ tour: onTour, date: "2026-11-22", lastDay: "2026-11-22" }),
    ];

    const tasks = financeTasks({ gigs, openTodo: 0 }, today);

    expect(tasks).toMatchObject([
      { kind: "settleTour", tour: { id: onTour.id, name: onTour.name }, gig: null },
    ]);
  });

  test.for([
    ["while a gig is still ahead", false, "2026-12-03"],
    ["once the tour is settled", true, "2026-11-22"],
  ] as const)("leaves out a tour %s", ([, settled, lastDate]) => {
    const onTour = tour(settled);
    const gigs = [
      played({ tour: onTour }),
      played({ tour: onTour, date: lastDate, lastDay: lastDate }),
    ];

    expect(kinds(gigs)).toStrictEqual([]);
  });

  test("names how many to-do items are open", () => {
    const tasks = financeTasks({ gigs: [], openTodo: 3 }, today);

    expect(tasks).toMatchObject([{ kind: "todo", open: 3, gig: null }]);
  });

  test("asks nothing without open to-do items", () => {
    expect(kinds([], 0)).toStrictEqual([]);
  });
});
