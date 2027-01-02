import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { engineerPlayed, split } from "./split";
import type { SplitPerson } from "./split";

const tobi = fakeId("user");

const member = (units = 1): SplitPerson => ({ id: fakeId("user"), units, mixed: 0, fixed: 0 });
const engineer = (mixed = 1): SplitPerson => ({ id: tobi, units: mixed, mixed, fixed: 0 });
const fixedEngineer = (fixed: number): SplitPerson => ({ id: tobi, units: 0, mixed: 0, fixed });

const band = [member(), member(), member(), member()];

const amountOf = (result: ReturnType<typeof split>, id: typeof tobi) =>
  result.shares.find((share) => share.id === id)?.amount;

const memberAmounts = (result: ReturnType<typeof split>) =>
  result.shares.filter((share) => share.id !== tobi).map((share) => share.amount);

describe("paying the sound engineer before the band cut", () => {
  test.for([
    { profit: 1000, engineerShare: 200, cut: 160, memberShare: 160, shortfall: 0 },
    { profit: 300, engineerShare: 100, cut: 40, memberShare: 40, shortfall: 0 },
    { profit: 50, engineerShare: 100, cut: 0, memberShare: 0, shortfall: 50 },
    { profit: -80, engineerShare: 100, cut: 0, memberShare: 0, shortfall: 180 },
  ])(
    "pays the engineer $engineerShare of $profit before taking the cut",
    ({ profit, engineerShare, cut, memberShare, shortfall }) => {
      const result = split(profit, [...band, engineer()], {
        cutPercent: 20,
        minimum: 100,
        engineerFirst: true,
      });

      expect(amountOf(result, tobi)).toBe(engineerShare);
      expect(memberAmounts(result)).toStrictEqual([
        memberShare,
        memberShare,
        memberShare,
        memberShare,
      ]);
      expect(result.cut).toBe(cut);
      expect(result.pool).toBe(profit - cut);
      expect(result.shortfall).toBe(shortfall);
    },
  );

  test("marks an engineer lifted to the minimum", () => {
    const result = split(300, [...band, engineer()], {
      cutPercent: 20,
      minimum: 100,
      engineerFirst: true,
    });

    expect(result.shares.find((share) => share.id === tobi)?.atMinimum).toBe(true);
  });

  test("pays a fixed share off the top before the cut", () => {
    const result = split(1000, [...band, fixedEngineer(250)], {
      cutPercent: 20,
      minimum: 100,
      engineerFirst: true,
    });

    expect(amountOf(result, tobi)).toBe(250);
    expect(memberAmounts(result)).toStrictEqual([150, 150, 150, 150]);
    expect(result.cut).toBe(150);
  });

  test("gives leftover cents to the band cut", () => {
    const result = split(1000.01, [member(), member(), member(), engineer()], {
      cutPercent: 10,
      minimum: 0,
      engineerFirst: true,
    });

    expect(amountOf(result, tobi)).toBe(250);
    expect(memberAmounts(result)).toStrictEqual([225, 225, 225]);
    expect(result.cut).toBe(75.01);
  });

  test("applies the minimum per gig mixed on a tour", () => {
    const result = split(1200, [member(2), member(2), engineer(2)], {
      cutPercent: 25,
      minimum: 300,
      engineerFirst: true,
    });

    expect(amountOf(result, tobi)).toBe(600);
    expect(memberAmounts(result)).toStrictEqual([225, 225]);
    expect(result.cut).toBe(150);
  });

  test("keeps the members' part in the band and still pays the engineer first", () => {
    const result = split(
      1000,
      [...band, engineer()],
      { cutPercent: 20, minimum: 100, engineerFirst: true },
      true,
    );

    expect(amountOf(result, tobi)).toBe(200);
    expect(memberAmounts(result)).toStrictEqual([0, 0, 0, 0]);
    expect(result.cut).toBe(800);
  });

  test("splits like the cut-first order when no engineer played", () => {
    const rule = { cutPercent: 20, minimum: 100 };

    const first = split(1000, band, { ...rule, engineerFirst: true });

    expect(first).toStrictEqual(split(1000, band, rule));
  });
});

describe("engineerPlayed", () => {
  const gig = { id: fakeId("gig"), engineers: [{ id: tobi, share: null }], played: [tobi] };

  test.for([
    { name: "an engineer ticked as played", gigs: [gig], played: true },
    { name: "an engineer left unticked", gigs: [{ ...gig, played: [] }], played: false },
    { name: "a gig without engineer", gigs: [{ ...gig, engineers: [] }], played: false },
    { name: "no gigs", gigs: [], played: false },
  ])("answers $played for $name", ({ gigs, played }) => {
    const answer = engineerPlayed(gigs);

    expect(answer).toBe(played);
  });
});
