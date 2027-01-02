import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { split, splitPreview } from "./split";

const simon = fakeId("user");
const tobi = fakeId("user");

const member = (id: typeof simon) => ({ id, units: 1, mixed: 0, fixed: 0 });
const engineer = (id: typeof simon) => ({ id, units: 1, mixed: 1, fixed: 0 });

const band = [
  member(simon),
  member(fakeId("user")),
  member(fakeId("user")),
  member(fakeId("user")),
];
const rule = { cutPercent: 10, minimum: 150 };

describe("keeping the members' part in the band", () => {
  test.for([
    { profit: 836.3, cut: 685.77, pool: 150.53, engineerShare: 150.53, shortfall: 0 },
    { profit: 400, cut: 250, pool: 150, engineerShare: 150, shortfall: 0 },
    { profit: 100, cut: 10, pool: 90, engineerShare: 150, shortfall: 60 },
    { profit: -80, cut: 0, pool: -80, engineerShare: 150, shortfall: 230 },
  ])(
    "keeps the members' part of $profit and still pays the engineer",
    ({ profit, cut, pool, engineerShare, shortfall }) => {
      const result = split(profit, [...band, engineer(tobi)], rule, true);

      expect(result.cut).toBe(cut);
      expect(result.pool).toBe(pool);
      expect(result.shares.find((share) => share.id === tobi)?.amount).toBe(engineerShare);
      expect(
        result.shares.filter((share) => share.id !== tobi).map((share) => share.amount),
      ).toStrictEqual([0, 0, 0, 0]);
      expect(result.shortfall).toBe(shortfall);
    },
  );

  test("keeps the whole profit when no engineer played", () => {
    const result = split(333.33, band, rule, true);

    expect(result.cut).toBe(333.33);
    expect(result.shares.map((share) => share.amount)).toStrictEqual([0, 0, 0, 0]);
  });

  test("previews the members at zero", () => {
    const preview = splitPreview(
      200,
      [{ id: fakeId("gig"), engineers: [{ id: tobi, share: null }], played: [simon, tobi] }],
      rule,
      true,
    );

    expect(preview.lines.map((line) => line.amount)).toStrictEqual([0, 150]);
    expect(preview.cut).toBe(50);
  });
});
