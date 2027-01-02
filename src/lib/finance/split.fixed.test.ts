import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { shareUnits, split } from "./split";

const simon = fakeId("user");
const lena = fakeId("user");
const jonas = fakeId("user");
const mara = fakeId("user");
const tobi = fakeId("user");

const member = (id: typeof simon, units = 1) => ({ id, units, mixed: 0, fixed: 0 });
const fixedEngineer = (id: typeof simon, fixed: number) => ({ id, units: 0, mixed: 0, fixed });

const band = [member(simon), member(lena), member(jonas), member(mara)];
const rule = { cutPercent: 10, minimum: 150 };

const amountOf = (result: ReturnType<typeof split>, id: typeof simon) =>
  result.shares.find((share) => share.id === id)?.amount;

describe("split with a fixed engineer share", () => {
  test.for([
    { profit: 836.3, fixed: 100, cut: 83.66, memberShare: 163.16, shortfall: 0 },
    { profit: 400, fixed: 300, cut: 40, memberShare: 15, shortfall: 0 },
    { profit: 400, fixed: 50, cut: 40, memberShare: 77.5, shortfall: 0 },
    { profit: 100, fixed: 200, cut: 10, memberShare: 0, shortfall: 110 },
    { profit: -80, fixed: 200, cut: 0, memberShare: 0, shortfall: 280 },
  ])(
    "pays the engineer exactly $fixed of a profit of $profit",
    ({ profit, fixed, cut, memberShare, shortfall }) => {
      const result = split(profit, [...band, fixedEngineer(tobi, fixed)], rule);

      expect(amountOf(result, tobi)).toBe(fixed);
      expect(
        result.shares.filter((share) => share.id !== tobi).map((share) => share.amount),
      ).toStrictEqual([memberShare, memberShare, memberShare, memberShare]);
      expect(result.cut).toBe(cut);
      expect(result.shortfall).toBe(shortfall);
    },
  );

  test("still pays the fixed share when the members' shares stay in the band", () => {
    const result = split(400, [...band, fixedEngineer(tobi, 120)], rule, true);

    expect(amountOf(result, tobi)).toBe(120);
    expect(result.cut).toBe(280);
  });

  test("does not mark a fixed share as paid at the minimum", () => {
    const result = split(400, [...band, fixedEngineer(tobi, 50)], rule);

    expect(result.shares.find((share) => share.id === tobi)?.atMinimum).toBe(false);
  });

  test("adds a fixed gig to the minimum of the engineer's other gigs on a tour", () => {
    const result = split(1000, [member(simon, 2), { id: tobi, units: 1, mixed: 1, fixed: 200 }], {
      cutPercent: 0,
      minimum: 300,
    });

    expect(amountOf(result, tobi)).toBe(500);
    expect(amountOf(result, simon)).toBe(500);
  });

  test("keeps profit equal to cut plus shares minus shortfall", () => {
    const people = [member(simon, 3), member(mara, 2), fixedEngineer(tobi, 99.99)];

    const result = split(1000.01, people, rule);

    const shares = result.shares.reduce((sum, share) => sum + Math.round(share.amount * 100), 0);
    const kept = Math.round(result.cut * 100) + shares - Math.round(result.shortfall * 100);

    expect(kept).toBe(100_001);
  });
});

describe("shareUnits with a fixed engineer share", () => {
  const dresden = fakeId("gig");
  const erfurt = fakeId("gig");

  test("gives the engineer of a gig with a fixed share that amount instead of a unit", () => {
    const units = shareUnits([
      { id: dresden, engineers: [{ id: tobi, share: 120 }], played: [simon, tobi] },
      { id: erfurt, engineers: [{ id: tobi, share: null }], played: [simon, tobi] },
    ]);

    expect(units).toStrictEqual([
      { id: simon, units: 2, mixed: 0, fixed: 0 },
      { id: tobi, units: 1, mixed: 1, fixed: 120 },
    ]);
  });

  test("pays a fixed share only to an engineer who played", () => {
    const units = shareUnits([
      { id: dresden, engineers: [{ id: tobi, share: 120 }], played: [simon] },
    ]);

    expect(units).toStrictEqual([{ id: simon, units: 1, mixed: 0, fixed: 0 }]);
  });
});
