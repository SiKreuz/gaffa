import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { buildChecklistItem } from "#lib/testing/checklistFixtures.js";

import type { ChecklistFacts } from "./checks";
import { resolveChecklist } from "./checks";
import { countsGig, dueTasks, gigTasks, tasksLabel } from "./overview";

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
  carCount: 1,
};

const items = (...overrides: Parameters<typeof buildChecklistItem>[0][]) =>
  resolveChecklist(
    overrides.map((override) => buildChecklistItem(override)),
    facts,
  );

const gig = (overrides: { date: string; status?: "confirmed" | "inquiry" | "cancelled" }) => ({
  id: faker.string.uuid(),
  title: faker.music.songName(),
  status: "confirmed" as const,
  facts,
  ...overrides,
});

describe("countsGig", () => {
  test.for([
    { status: "inquiry", expected: false },
    { status: "option", expected: true },
    { status: "confirmed", expected: true },
    { status: "contracted", expected: true },
    { status: "played", expected: true },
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
      { ...gig({ date: "2026-11-21", status: "inquiry" }), items: items({}) },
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

describe("dueTasks", () => {
  test("lists overdue and soon items per counted gig, ordered by date and due date", () => {
    const later = gig({ date: "2026-12-01" });
    const sooner = gig({ date: "2026-11-01" });
    const ignored = gig({ date: "2026-11-02", status: "cancelled" });

    const due = dueTasks(
      [
        { ...later, items: items({ dueOffsetDays: -30, label: "a" }, { dueOffsetDays: -60 }) },
        {
          ...sooner,
          items: items(
            { dueOffsetDays: 1, label: "b" },
            { dueOffsetDays: -7, label: "c" },
            { dueOffsetDays: 30 },
            { dueOffsetDays: -7, done: true },
            { dueOffsetDays: null },
          ),
        },
        { ...ignored, items: items({ dueOffsetDays: -30 }) },
      ],
      today,
    );

    expect(due.overdue).toBe(2);
    expect(due.soon).toBe(2);
    expect(due.later).toBe(1);
    expect(due.groups.map((group) => group.gigId)).toStrictEqual([sooner.id, later.id]);
    expect(due.groups.map((group) => group.items.map((item) => item.label))).toStrictEqual([
      ["c", "b"],
      [expect.any(String), "a"],
    ]);
  });

  test("returns no groups when nothing is due", () => {
    const due = dueTasks(
      [{ ...gig({ date: "2026-12-24" }), items: items({ dueOffsetDays: -7 }) }],
      today,
    );

    expect(due).toStrictEqual({ overdue: 0, soon: 0, later: 1, groups: [] });
  });
});
