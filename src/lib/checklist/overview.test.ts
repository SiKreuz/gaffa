import { faker } from "@faker-js/faker";
import { assert, describe, expect, test } from "vitest";

import type { GigStatus } from "#lib/enums.js";
import { buildChecklistItem, buildOpenTask } from "#lib/testing/checklistFixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import type { ChecklistFacts } from "./checks";
import { resolveChecklist } from "./checks";
import {
  countsGig,
  dueSummary,
  gigTasks,
  openTasks,
  overdueCount,
  taskBuckets,
  tasksByGig,
  tasksLabel,
  withTicked,
} from "./overview";

const today = "2026-10-28";

const facts: ChecklistFacts = {
  dealSpecified: true,
  dealType: "fixedFee",
  invoiceStatus: "open",
  gemaReported: false,
  hasHouseContact: true,
  hasSoundEngineer: true,
  hasGetIn: true,
  hasShowStart: true,
  songCount: 1,
  hasAccommodation: true,
  unplacedCount: 0,
  carCount: 1,
};

const items = (...overrides: Parameters<typeof buildChecklistItem>[0][]) =>
  resolveChecklist(
    overrides.map((override) => buildChecklistItem(override)),
    facts,
  );

const gig = (overrides: { date: string; status?: GigStatus }) => ({
  id: fakeId("gig"),
  title: faker.music.songName(),
  city: faker.location.city(),
  status: "confirmed" as const,
  facts,
  ...overrides,
});

describe("countsGig", () => {
  test.for([
    { status: "requested", expected: false },
    { status: "pending", expected: false },
    { status: "confirmed", expected: true },
    { status: "declined", expected: false },
    { status: "cancelled", expected: false },
  ] as const)("counts a $status gig: $expected", ({ status, expected }) => {
    expect(countsGig(status)).toBe(expected);
  });
});

describe("gigTasks", () => {
  test("counts open items and flags an overdue one", () => {
    const list = items(
      { dueOffsetDays: -30, label: "overdue" },
      { dueOffsetDays: -20 },
      { dueOffsetDays: -25, done: true },
    );

    const tasks = gigTasks({ ...gig({ date: "2026-11-21" }), items: list }, today);

    expect(tasks).toStrictEqual({
      open: 2,
      done: 1,
      total: 3,
      level: "overdue",
      next: { label: "overdue", dueDate: "2026-10-22" },
    });
  });

  test("flags an item due within 7 days as soon", () => {
    const list = items({ dueOffsetDays: -20 }, { dueOffsetDays: 30 });

    const tasks = gigTasks({ ...gig({ date: "2026-11-21" }), items: list }, today);

    expect(tasks?.level).toBe("soon");
  });

  test("reports no level when nothing is due soon and no next item without due dates", () => {
    const list = items({ dueOffsetDays: null });

    const tasks = gigTasks({ ...gig({ date: "2026-11-21" }), items: list }, today);

    expect(tasks).toMatchObject({ open: 1, level: null, next: null });
  });

  test("skips gigs that don't count", () => {
    const tasks = gigTasks(
      { ...gig({ date: "2026-11-21", status: "pending" }), items: items({}) },
      today,
    );

    expect(tasks).toBeNull();
  });
});

describe("tasksLabel", () => {
  test.for([
    { tasks: null, de: "–", en: "–" },
    { tasks: { open: 0, done: 4, total: 4, level: null, next: null }, de: "erledigt", en: "done" },
    {
      tasks: { open: 3, done: 1, total: 4, level: "overdue", next: null },
      de: "3 offen",
      en: "3 open",
    },
  ] as const)("labels the tasks as $de and $en", ({ tasks, de, en }) => {
    expect(tasksLabel(tasks, "de")).toBe(de);
    expect(tasksLabel(tasks, "en")).toBe(en);
  });
});

describe("dueSummary", () => {
  test("counts overdue and soon tasks and picks the first dated one as next", () => {
    const first = buildOpenTask({ level: "overdue", dueDate: "2026-10-20" });
    const tasks = [
      first,
      buildOpenTask({ level: "overdue", dueDate: "2026-10-25" }),
      buildOpenTask({ level: "soon", dueDate: "2026-10-30" }),
      buildOpenTask({ level: "later", dueDate: null }),
    ];

    const summary = dueSummary(tasks);

    expect(summary).toStrictEqual({
      overdue: 2,
      soon: 1,
      next: { label: first.label, gigTitle: first.gig.title, dueDate: "2026-10-20" },
    });
  });

  test("has no next task when no task has a due date", () => {
    const summary = dueSummary([buildOpenTask({ level: "later", dueDate: null })]);

    expect(summary).toStrictEqual({ overdue: 0, soon: 0, next: null });
  });
});

describe("openTasks", () => {
  const later = gig({ date: "2026-12-01" });
  const sooner = gig({ date: "2026-11-01" });
  const tasks = openTasks(
    [
      {
        ...later,
        items: items(
          { dueOffsetDays: -30, label: "a" },
          { dueOffsetDays: null, label: "e" },
          { dueOffsetDays: -60, done: true },
        ),
      },
      {
        ...sooner,
        items: items(
          { dueOffsetDays: 1, label: "b" },
          { dueOffsetDays: -7, label: "c" },
          { dueOffsetDays: 30, label: "d" },
        ),
      },
      { ...gig({ date: "2026-11-02", status: "cancelled" }), items: items({ dueOffsetDays: -30 }) },
    ],
    today,
  );

  test("lists the open items of counted gigs with their level, by due date, undated last", () => {
    expect(tasks.map((task) => [task.label, task.level, task.dueDate])).toStrictEqual([
      ["c", "overdue", "2026-10-25"],
      ["a", "soon", "2026-11-01"],
      ["b", "soon", "2026-11-02"],
      ["d", "later", "2026-12-01"],
      ["e", "later", null],
    ]);
  });

  test("carries each task's gig", () => {
    expect(tasks[0]?.gig).toStrictEqual({
      id: sooner.id,
      title: sooner.title,
      date: sooner.date,
      city: sooner.city,
    });
  });

  test("buckets the tasks by level", () => {
    const buckets = taskBuckets(tasks);

    expect(buckets.overdue.map((task) => task.label)).toStrictEqual(["c"]);
    expect(buckets.soon.map((task) => task.label)).toStrictEqual(["a", "b"]);
    expect(buckets.later.map((task) => task.label)).toStrictEqual(["d", "e"]);
  });

  test("keeps a ticked task that left the list in its place, marked done", () => {
    const [, ticked] = tasks;
    assert(ticked);
    const remaining = tasks.filter((task) => task.id !== ticked.id);

    const shown = withTicked(remaining, [{ ...ticked, done: true }]);

    expect(shown.map((task) => [task.label, task.done])).toStrictEqual([
      ["c", false],
      ["a", true],
      ["b", false],
      ["d", false],
      ["e", false],
    ]);
  });

  test("shows a ticked task that is still listed as done", () => {
    const [ticked] = tasks;
    assert(ticked);

    const shown = withTicked(tasks, [{ ...ticked, done: true }]);

    expect(shown.map((task) => task.done)).toStrictEqual([true, false, false, false, false]);
  });

  test("groups the tasks by gig in date order", () => {
    const groups = tasksByGig(tasks);

    expect(groups.map((group) => group.gig.id)).toStrictEqual([sooner.id, later.id]);
    expect(groups.map((group) => group.tasks.map((task) => task.label))).toStrictEqual([
      ["c", "b", "d"],
      ["a", "e"],
    ]);
  });
});

describe("overdueCount", () => {
  test("counts the open items whose due date has passed", () => {
    const list = items(
      { dueOffsetDays: -30 },
      { dueOffsetDays: -25 },
      { dueOffsetDays: -30, done: true },
      { dueOffsetDays: 1 },
      { dueOffsetDays: null },
    );

    const count = overdueCount({ ...gig({ date: "2026-11-21" }), items: list }, today);

    expect(count).toBe(2);
  });

  test.for(["pending", "declined", "cancelled"] as const)(
    "counts nothing for a %s gig",
    (status) => {
      const list = items({ dueOffsetDays: -30 });

      const count = overdueCount({ ...gig({ date: "2026-11-21", status }), items: list }, today);

      expect(count).toBe(0);
    },
  );
});
