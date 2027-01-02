import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { candidates, playedGig, shareUnits, splitPreview } from "./split";

const [simon, lena, jonas, mara] = [fakeId("user"), fakeId("user"), fakeId("user"), fakeId("user")];
const [tobi, kai] = [fakeId("user"), fakeId("user")];
const band = [simon, lena, jonas, mara];
const rule = { cutPercent: 10, minimum: 150 };

const mixedByBoth = (tobisShare: number | null = null, kaisShare: number | null = null) => ({
  id: fakeId("gig"),
  engineers: [
    { id: tobi, share: tobisShare },
    { id: kai, share: kaisShare },
  ],
  played: [...band, tobi, kai],
});

const amountsOf = ({ lines }: ReturnType<typeof splitPreview>) => lines.map((line) => line.amount);

describe("splitting a gig with two sound engineers", () => {
  test.for([
    {
      name: "gives each a share unit",
      profit: 1200,
      gig: mixedByBoth(),
      amounts: [180, 180, 180, 180, 180, 180],
      cut: 120,
      shortfall: 0,
    },
    {
      name: "lifts each to their own minimum",
      profit: 500,
      gig: mixedByBoth(),
      amounts: [37.5, 37.5, 37.5, 37.5, 150, 150],
      cut: 50,
      shortfall: 0,
    },
    {
      name: "pays both minimums out of a small profit",
      profit: 200,
      gig: mixedByBoth(),
      amounts: [0, 0, 0, 0, 150, 150],
      cut: 20,
      shortfall: 120,
    },
    {
      name: "pays one a fixed amount and the other a share",
      profit: 1300,
      gig: mixedByBoth(250),
      amounts: [184, 184, 184, 184, 250, 184],
      cut: 130,
      shortfall: 0,
    },
    {
      name: "pays both their own fixed amount",
      profit: 1000,
      gig: mixedByBoth(200, 100),
      amounts: [150, 150, 150, 150, 200, 100],
      cut: 100,
      shortfall: 0,
    },
  ])("$name", ({ profit, gig, amounts, cut, shortfall }) => {
    const preview = splitPreview(profit, [gig], rule);

    expect(amountsOf(preview)).toStrictEqual(amounts);
    expect(preview.cut).toBe(cut);
    expect(preview.shortfall).toBe(shortfall);
  });

  test("pays both before the band cut", () => {
    const preview = splitPreview(1200, [mixedByBoth()], { ...rule, engineerFirst: true });

    expect(amountsOf(preview)).toStrictEqual([180, 180, 180, 180, 200, 200]);
    expect(preview.cut).toBe(80);
  });

  test("still pays both when the members' shares stay in the band", () => {
    const preview = splitPreview(1200, [mixedByBoth()], rule, true);

    expect(amountsOf(preview)).toStrictEqual([0, 0, 0, 0, 180, 180]);
    expect(preview.cut).toBe(840);
  });

  test("adds up each engineer's own gigs on a tour", () => {
    const both = { ...mixedByBoth(null, 100), played: [simon, tobi, kai] };
    const alone = {
      id: fakeId("gig"),
      engineers: [{ id: tobi, share: null }],
      played: [simon, tobi],
    };

    const preview = splitPreview(1100, [both, alone], { cutPercent: 0, minimum: 150 });

    expect(preview.lines).toMatchObject([
      { id: simon, units: 2, mixed: 0, fixed: 0, amount: 500 },
      { id: tobi, units: 2, mixed: 2, fixed: 0, amount: 500 },
      { id: kai, units: 0, mixed: 0, fixed: 100, amount: 100 },
    ]);
  });

  test("counts only the engineer who played", () => {
    const units = shareUnits([{ ...mixedByBoth(null, 100), played: [tobi] }]);

    expect(units).toStrictEqual([{ id: tobi, units: 1, mixed: 1, fixed: 0 }]);
  });
});

describe("who played a gig with two sound engineers", () => {
  test("names both, each with their own fixed amount", () => {
    const id = fakeId("gig");

    const played = playedGig(
      {
        id,
        rsvps: [{ userId: simon, answer: "yes" }],
        tech: { soundEngineers: [{ id: tobi }, { id: kai }], houseEngineer: false },
        engineerShares: [{ userId: kai, amount: 80 }],
      },
      [{ id: simon }],
    );

    expect(played).toStrictEqual({
      id,
      engineers: [
        { id: tobi, share: null },
        { id: kai, share: 80 },
      ],
      played: [simon, tobi, kai],
      former: [],
    });
  });

  test("offers both", () => {
    const offered = candidates({ ...mixedByBoth(), played: [] }, [simon]);

    expect(offered).toStrictEqual([simon, tobi, kai]);
  });
});
