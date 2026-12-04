import { describe, expect, test } from "vitest";

import {
  buildGigChoice,
  buildPerson,
  buildTodoEntry,
  buildTodoTour,
  onBand,
  onGig,
  onTour,
} from "#lib/testing/financeFixtures.js";

import { forPerson, openCount, todoGroups, todoPeople, todoStats } from "./todo";

const at = new Date("2026-11-20T10:00:00Z");
const done = { filedAt: at, bookedAt: at, settledAt: at };

describe("todoGroups", () => {
  test("puts a gig's entries into one group named after the gig", () => {
    const gig = buildGigChoice({ date: "2026-11-14" });
    const later = buildTodoEntry({ scope: onGig(gig), date: "2026-11-16" });
    const earlier = buildTodoEntry({ scope: onGig(gig), date: "2026-11-15" });

    const [group, ...rest] = todoGroups([later, earlier]);

    expect(rest).toStrictEqual([]);
    expect(group).toMatchObject({ kind: "gig", key: `gig:${gig.id}`, gig, date: "2026-11-14" });
    expect(group?.sections).toStrictEqual([{ gig: null, entries: [earlier, later] }]);
  });

  test("gathers a tour's gigs as sections and its own entries last", () => {
    const tour = buildTodoTour({ start: "2026-10-01", end: "2026-10-05" });
    const [first, second] = [
      buildGigChoice({ date: "2026-10-01" }),
      buildGigChoice({ date: "2026-10-04" }),
    ];
    const bus = buildTodoEntry({ scope: onTour(tour), tour, date: "2026-10-05" });
    const fuel = buildTodoEntry({ scope: onGig(second), tour, date: "2026-10-04" });
    const fee = buildTodoEntry({ scope: onGig(first), tour, date: "2026-10-01" });

    const [group] = todoGroups([bus, fuel, fee]);

    expect(group).toMatchObject({ kind: "tour", key: `tour:${tour.id}`, tour, date: "2026-10-01" });
    expect(group?.sections).toStrictEqual([
      { gig: first, entries: [fee] },
      { gig: second, entries: [fuel] },
      { gig: null, entries: [bus] },
    ]);
  });

  test("groups band entries per month", () => {
    const rent = buildTodoEntry({ scope: onBand, date: "2026-11-03" });
    const strings = buildTodoEntry({ scope: onBand, date: "2026-11-28" });
    const october = buildTodoEntry({ scope: onBand, date: "2026-10-30" });

    const groups = todoGroups([rent, strings, october]);

    expect(groups.map((group) => group.key)).toStrictEqual(["month:2026-10", "month:2026-11"]);
    expect(groups[1]).toMatchObject({ kind: "month", month: "2026-11", date: "2026-11-01" });
    expect(groups[1]?.sections).toStrictEqual([{ gig: null, entries: [rent, strings] }]);
  });

  test("lists the oldest open group first and finished groups after the open ones", () => {
    const old = buildTodoEntry({ scope: onBand, date: "2026-01-10", ...done, heldBy: null });
    const newer = buildTodoEntry({ scope: onGig(buildGigChoice({ date: "2026-11-01" })) });
    const older = buildTodoEntry({ scope: onGig(buildGigChoice({ date: "2026-09-01" })) });

    const groups = todoGroups([newer, old, older]);

    expect(groups.map((group) => group.date)).toStrictEqual([
      "2026-09-01",
      "2026-11-01",
      "2026-01-01",
    ]);
    expect(groups.map((group) => group.done)).toStrictEqual([false, false, true]);
  });

  test("counts the steps of a group", () => {
    const lena = buildPerson();
    const gig = buildGigChoice();
    const entries = [
      buildTodoEntry({ scope: onGig(gig), direction: "expense", heldBy: lena, filedAt: at }),
      buildTodoEntry({ scope: onGig(gig), direction: "expense", heldBy: null, bookedAt: at }),
    ];

    const [group] = todoGroups(entries);

    expect(group?.steps).toStrictEqual({ done: 2, total: 5 });
  });
});

describe("todoStats", () => {
  test("counts what is not filed, booked or settled, what is owed back and what is still to pay", () => {
    const lena = buildPerson();
    const entries = [
      buildTodoEntry({ direction: "expense", heldBy: lena, amount: 84.2, filedAt: at }),
      buildTodoEntry({ direction: "expense", heldBy: lena, amount: 15.8, bookedAt: at }),
      buildTodoEntry({ direction: "income", heldBy: lena, amount: 300 }),
      buildTodoEntry({ direction: "expense", heldBy: null, amount: 50, filedAt: at, bookedAt: at }),
      buildTodoEntry({
        direction: "expense",
        payLater: true,
        amount: 150,
        ...done,
        settledAt: null,
      }),
    ];

    expect(todoStats(entries)).toStrictEqual({
      unfiled: 2,
      unbooked: 2,
      unsettled: 4,
      owed: 100,
      toPay: 150,
    });
  });
});

describe("todoPeople and forPerson", () => {
  const [mara, lena] = [buildPerson({ name: "Mara" }), buildPerson({ name: "Lena" })];
  const entries = [
    buildTodoEntry({ heldBy: mara }),
    buildTodoEntry({ heldBy: null }),
    buildTodoEntry({ heldBy: lena }),
    buildTodoEntry({ heldBy: mara }),
  ];

  test("names everyone holding money once, sorted by name", () => {
    expect(todoPeople(entries)).toStrictEqual([lena, mara]);
  });

  test.for([
    ["only the entries a person holds", mara.id, [entries[0], entries[3]]],
    ["every entry without a person", null, entries],
  ] as const)("keeps %s", ([, personId, kept]) => {
    expect(forPerson(entries, personId)).toStrictEqual(kept);
  });
});

describe("openCount", () => {
  const lena = buildPerson();

  test.for([
    ["a filed and booked band-account expense", "expense", null, { filedAt: at, bookedAt: at }, 0],
    ["band-account income not yet received", "income", null, { filedAt: at, bookedAt: at }, 1],
    ["a paid-back expense with every check", "expense", lena, done, 0],
    ["an expense with no check", "expense", null, {}, 1],
  ] as const)("counts %s as %i open", ([, direction, heldBy, stamps, open]) => {
    expect(openCount([buildTodoEntry({ direction, heldBy, ...stamps })])).toBe(open);
  });
});
