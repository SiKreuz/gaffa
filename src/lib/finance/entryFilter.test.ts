import { describe, expect, test } from "vitest";

import {
  buildPerson,
  buildScopedEntry,
  onBand,
  onGig,
  onTour,
} from "#lib/testing/financeFixtures.js";

import { filterEntries, noFilter, peopleIn } from "./entryFilter";

const [mara, simon] = [buildPerson({ name: "Mara" }), buildPerson({ name: "Simon" })];

const strings = buildScopedEntry({ scope: onBand, heldBy: mara, settledAt: null });
const rent = buildScopedEntry({ scope: onBand, heldBy: null });
const bus = buildScopedEntry({ scope: onTour(), heldBy: simon, settledAt: new Date() });
const fee = buildScopedEntry({ scope: onGig(), direction: "income", heldBy: null });
const all = [strings, rent, bus, fee];

describe("filterEntries", () => {
  test("keeps every entry without a filter", () => {
    expect(filterEntries(all, noFilter)).toStrictEqual(all);
  });

  test.for([
    ["gig", [fee]],
    ["tour", [bus]],
    ["band", [strings, rent]],
  ] as const)("keeps the entries on a %s", ([scope, kept]) => {
    expect(filterEntries(all, { ...noFilter, scope })).toStrictEqual(kept);
  });

  test.for([
    ["open", [strings]],
    ["settled", [bus]],
  ] as const)("keeps the %s entries a person paid", ([state, kept]) => {
    expect(filterEntries(all, { ...noFilter, state })).toStrictEqual(kept);
  });

  test("keeps the entries a person paid or holds", () => {
    expect(filterEntries(all, { ...noFilter, person: simon.id })).toStrictEqual([bus]);
  });

  test("combines the filters", () => {
    const filter = { scope: "band", state: "open", person: simon.id } as const;

    expect(filterEntries(all, filter)).toStrictEqual([]);
  });
});

describe("peopleIn", () => {
  test("names each person who paid or holds money once, by name", () => {
    const again = buildScopedEntry({ heldBy: mara });

    expect(peopleIn([bus, strings, rent, again])).toStrictEqual([mara, simon]);
  });
});
