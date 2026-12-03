import { assert, describe, expect, test } from "vitest";

import { compareText } from "#lib/sort.js";
import {
  buildGigChoice,
  buildPerson,
  buildReceipt,
  buildTodoEntry,
  buildTodoTour,
  onBand,
  onGig,
  onTour,
} from "#lib/testing/financeFixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { findGroup, receiptPlan, zipSearch } from "./receiptZip";
import type { PlannedReceipt } from "./receiptZip";
import { zipGroupOf } from "./receiptZip.schema";
import { todoGroups } from "./todo";
import type { TodoEntry } from "./todo.types";

const nuernberg = buildGigChoice({
  date: "2026-11-20",
  venue: { name: "Kulturzentrum", city: "Nürnberg" },
});

function groupOf(...entries: TodoEntry[]) {
  const [group, ...rest] = todoGroups(entries);
  assert(group && rest.length === 0);
  return group;
}

const pathsOf = (items: readonly PlannedReceipt[]) => items.map((item) => item.path);

describe("findGroup", () => {
  const tour = buildTodoTour();
  const onItsOwn = buildGigChoice();
  const onTheTour = buildGigChoice();
  const groups = todoGroups([
    buildTodoEntry({ scope: onTour(tour), tour }),
    buildTodoEntry({ scope: onGig(onTheTour), tour }),
    buildTodoEntry({ scope: onGig(onItsOwn) }),
    buildTodoEntry({ scope: onBand, date: "2026-11-03" }),
  ]);

  test.for([
    [{ kind: "tour", tourId: tour.id }, `tour:${tour.id}`],
    [{ kind: "gig", gigId: onItsOwn.id }, `gig:${onItsOwn.id}`],
    [{ kind: "month", month: "2026-11" }, "month:2026-11"],
  ] as const)("finds %o", ([wanted, key]) => {
    expect(findGroup(groups, wanted)?.key).toBe(key);
  });

  test.for([
    { kind: "gig", gigId: onTheTour.id },
    { kind: "gig", gigId: fakeId("gig") },
    { kind: "tour", tourId: fakeId("tour") },
    { kind: "month", month: "2026-10" },
  ] as const)("finds nothing for %o", (wanted) => {
    expect(findGroup(groups, wanted)).toBeUndefined();
  });
});

describe("receiptPlan", () => {
  test("names a gig's receipts by date, place, category, person and amount", () => {
    const fuel = buildTodoEntry({
      scope: onGig(nuernberg),
      date: "2026-11-20",
      category: "travel",
      amount: 84.2,
      heldBy: buildPerson({ name: "Lena K." }),
      receipt: buildReceipt("IMG 4711.JPG"),
    });

    const plan = receiptPlan(groupOf(fuel), "de");

    expect(plan.name).toBe("2026-11-20_kulturzentrum-nuernberg.zip");
    expect(pathsOf(plan.items)).toStrictEqual(["2026-11-20_Nuernberg_Reise_Lena-K_84,20.jpg"]);
  });

  test.for([
    ["Jörg Müßig", "Joerg-Muessig"],
    ["ÄÖÜ ẞ", "AeOeUe-SS"],
    ["Ça va, Zoë", "Ca-va-Zoe"],
    ["../../etc/passwd", "etc-passwd"],
    [String.raw`C:\Windows`, "C-Windows"],
    ["🎸", ""],
  ] as const)("writes the person %j as %j", ([name, safe]) => {
    const entry = buildTodoEntry({
      scope: onGig(nuernberg),
      date: "2026-11-20",
      category: "gear",
      amount: 5,
      heldBy: buildPerson({ name }),
      receipt: buildReceipt("a.pdf"),
    });

    const [item] = receiptPlan(groupOf(entry), "de").items;

    expect(item?.path).toBe(
      ["2026-11-20_Nuernberg_Equipment", safe, "5,00.pdf"].filter(Boolean).join("_"),
    );
  });

  test("names a band month and the band account", () => {
    const entry = buildTodoEntry({
      scope: onBand,
      date: "2026-11-03",
      category: "rent",
      amount: 120,
      heldBy: null,
      receipt: buildReceipt("Quittung.pdf"),
    });

    const plan = receiptPlan(groupOf(entry), "de");

    expect(plan.name).toBe("band-2026-11.zip");
    expect(pathsOf(plan.items)).toStrictEqual(["2026-11-03_Band_Miete_Bandkonto_120,00.pdf"]);
  });

  test("numbers equal names and leaves entries without receipt without a path", () => {
    const same = {
      scope: onGig(nuernberg),
      date: "2026-11-20",
      category: "catering",
      amount: 12.5,
      heldBy: null,
    } as const;
    const [first, second, third] = [
      fakeId("ledgerEntry"),
      fakeId("ledgerEntry"),
      fakeId("ledgerEntry"),
    ].toSorted(compareText);
    const entries = [
      buildTodoEntry({ ...same, id: first, receipt: buildReceipt("a.png") }),
      buildTodoEntry({ ...same, id: second, receipt: buildReceipt("b.png") }),
      buildTodoEntry({ ...same, id: third, receipt: null }),
    ];

    const plan = receiptPlan(groupOf(...entries), "de");

    expect(pathsOf(plan.items)).toStrictEqual([
      "2026-11-20_Nuernberg_Verpflegung_Bandkonto_12,50.png",
      "2026-11-20_Nuernberg_Verpflegung_Bandkonto_12,50_2.png",
      null,
    ]);
  });

  test("puts a tour's gigs into numbered folders by date and its own entries into 00", () => {
    const tour = buildTodoTour({ name: "Herbsttour 2026" });
    const leipzig = buildGigChoice({
      date: "2026-10-01",
      venue: { name: "Werk 2", city: "Leipzig" },
    });
    const hamburg = buildGigChoice({ date: "2026-10-04", venue: null, title: "Molotow Hamburg" });
    const entry = (scope: TodoEntry["scope"], date: string) =>
      buildTodoEntry({
        scope,
        tour,
        date,
        category: "other",
        amount: 1,
        heldBy: null,
        receipt: buildReceipt("x.jpg"),
      });

    const plan = receiptPlan(
      groupOf(
        entry(onTour(tour), "2026-10-02"),
        entry(onGig(hamburg), "2026-10-04"),
        entry(onGig(leipzig), "2026-10-01"),
      ),
      "de",
    );

    expect(plan.name).toBe("herbsttour-2026.zip");
    expect(pathsOf(plan.items)).toStrictEqual([
      "01_Leipzig/2026-10-01_Leipzig_Sonstiges_Bandkonto_1,00.jpg",
      "02_Molotow-Hamburg/2026-10-04_Molotow-Hamburg_Sonstiges_Bandkonto_1,00.jpg",
      "00_Tour-allgemein/2026-10-02_Herbsttour-2026_Sonstiges_Bandkonto_1,00.jpg",
    ]);
  });

  test("names the overview per locale", () => {
    const group = groupOf(buildTodoEntry());

    const names = [receiptPlan(group, "de").overview, receiptPlan(group, "en").overview];

    expect(names).toStrictEqual(["uebersicht.csv", "overview.csv"]);
  });

  test.for([
    ["Lena K", "LENA K"],
    ["Mara", "mara"],
  ] as const)("numbers %j and %j apart, as names that differ only in case", ([one, other]) => {
    const [first, second] = [fakeId("ledgerEntry"), fakeId("ledgerEntry")].toSorted(compareText);
    const entry = (id: typeof first, name: string) =>
      buildTodoEntry({
        id,
        scope: onGig(nuernberg),
        date: "2026-11-20",
        category: "gear",
        amount: 5,
        heldBy: buildPerson({ name }),
        receipt: buildReceipt("a.pdf"),
      });

    const plan = receiptPlan(groupOf(entry(first, one), entry(second, other)), "de");

    expect(pathsOf(plan.items).map((path) => path?.endsWith("_5,00_2.pdf"))).toStrictEqual([
      false,
      true,
    ]);
  });

  test("names a gig and a tour whose names hold no letters by a fallback word", () => {
    const gig = buildGigChoice({ date: "2026-11-20", venue: { name: "🎸", city: "🎸" } });
    const tour = buildTodoTour({ name: "🎸" });

    const names = [
      receiptPlan(groupOf(buildTodoEntry({ scope: onGig(gig) })), "de").name,
      receiptPlan(groupOf(buildTodoEntry({ scope: onTour(tour), tour })), "de").name,
    ];

    expect(names).toStrictEqual(["2026-11-20_gig.zip", "tour.zip"]);
  });
});

describe("zipSearch", () => {
  test("asks for each to-do group by its tour, gig or month", () => {
    const tour = buildTodoTour();
    const gig = buildGigChoice();
    const groups = todoGroups([
      buildTodoEntry({ scope: onGig(), tour }),
      buildTodoEntry({ scope: onGig(gig) }),
      buildTodoEntry({ scope: onBand, date: "2026-11-03" }),
    ]);

    const asked = groups.map((group) => zipGroupOf(new URLSearchParams(zipSearch(group))));

    expect(asked).toHaveLength(3);
    expect(asked).toStrictEqual(
      expect.arrayContaining([
        { kind: "tour", tourId: tour.id },
        { kind: "gig", gigId: gig.id },
        { kind: "month", month: "2026-11" },
      ]),
    );
  });
});
