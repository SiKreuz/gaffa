import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import {
  candidates,
  equalShare,
  settledShortfall,
  playedGig,
  shareUnits,
  split,
  splitPreview,
  togglePlayer,
} from "./split";

const simon = fakeId("user");
const lena = fakeId("user");
const jonas = fakeId("user");
const mara = fakeId("user");
const tobi = fakeId("user");
const kai = fakeId("user");

const member = (id: typeof simon, units = 1) => ({ id, units, mixed: 0 });
const engineer = (id: typeof simon, mixed = 1) => ({ id, units: mixed, mixed });

const band = [member(simon), member(lena), member(jonas), member(mara)];
const rule = { cutPercent: 10, minimum: 150 };

const amountOf = (result: ReturnType<typeof split>, id: typeof simon) =>
  result.shares.find((share) => share.id === id)?.amount;

describe("split", () => {
  test.for([
    { profit: 836.3, cut: 83.65, engineerShare: 150.53, memberShare: 150.53, shortfall: 0 },
    { profit: 400, cut: 40, engineerShare: 150, memberShare: 52.5, shortfall: 0 },
    { profit: 100, cut: 10, engineerShare: 150, memberShare: 0, shortfall: 60 },
    { profit: -80, cut: 0, engineerShare: 150, memberShare: 0, shortfall: 230 },
  ])(
    "splits a profit of $profit between four members and the engineer",
    ({ profit, cut, engineerShare, memberShare, shortfall }) => {
      const result = split(profit, [...band, engineer(tobi)], rule);

      expect(result.cut).toBe(cut);
      expect(amountOf(result, tobi)).toBe(engineerShare);
      expect(
        result.shares.filter((share) => share.id !== tobi).map((share) => share.amount),
      ).toStrictEqual([memberShare, memberShare, memberShare, memberShare]);
      expect(result.shortfall).toBe(shortfall);
    },
  );

  test("marks an engineer paid at the minimum", () => {
    const result = split(400, [...band, engineer(tobi)], rule);

    expect(result.shares.find((share) => share.id === tobi)?.atMinimum).toBe(true);
  });

  test("gives the cents a three-way split leaves over to the band", () => {
    const result = split(100, [member(simon), member(lena), member(jonas)], {
      cutPercent: 0,
      minimum: 0,
    });

    expect(result.shares.map((share) => share.amount)).toStrictEqual([33.33, 33.33, 33.33]);
    expect(result.cut).toBe(0.01);
  });

  test("keeps everything for the band when nobody played", () => {
    const result = split(250.5, [], rule);

    expect(result.shares).toStrictEqual([]);
    expect(result.cut).toBe(250.5);
  });

  test("pays the whole pool to an engineer without members when it is above the minimum", () => {
    const result = split(500, [engineer(tobi)], rule);

    expect(amountOf(result, tobi)).toBe(450);
    expect(result.cut).toBe(50);
  });

  test("shares the pool between members only without an engineer", () => {
    const result = split(100, band, rule);

    expect(result.shares.map((share) => share.amount)).toStrictEqual([22.5, 22.5, 22.5, 22.5]);
    expect(result.shortfall).toBe(0);
  });

  test("pays nobody and shows the loss as shortfall without an engineer", () => {
    const result = split(-80, band, rule);

    expect(result.shares.map((share) => share.amount)).toStrictEqual([0, 0, 0, 0]);
    expect(result.shortfall).toBe(80);
  });

  test("takes no cut from a band cut of zero percent", () => {
    const result = split(836.3, [...band, engineer(tobi)], { cutPercent: 0, minimum: 150 });

    expect(result.pool).toBe(836.3);
    expect(amountOf(result, simon)).toBe(167.26);
  });

  test.for([
    { profit: 836.3, people: [...band, engineer(tobi)] },
    { profit: 100, people: [...band, engineer(tobi)] },
    { profit: -80, people: [...band, engineer(tobi)] },
    { profit: 1000.01, people: [member(simon, 3), member(mara, 2), engineer(tobi, 3)] },
    { profit: 77.77, people: [member(simon), member(lena), member(jonas)] },
  ])("keeps profit equal to cut plus shares minus shortfall for $profit", ({ profit, people }) => {
    const result = split(profit, people, rule);

    const shares = result.shares.reduce((sum, share) => sum + Math.round(share.amount * 100), 0);
    const kept = Math.round(result.cut * 100) + shares - Math.round(result.shortfall * 100);
    expect(kept).toBe(Math.round(profit * 100));
  });
});

describe("split of a tour", () => {
  const tour = [
    member(simon, 3),
    member(lena, 3),
    member(jonas, 3),
    member(mara, 2),
    engineer(tobi, 3),
  ];

  test("pays the engineer the minimum per gig mixed", () => {
    const result = split(1000, tour, rule);

    expect(amountOf(result, tobi)).toBe(450);
  });

  test("shares the rest by gigs played", () => {
    const result = split(1000, tour, rule);

    expect([simon, lena, jonas, mara].map((id) => amountOf(result, id))).toStrictEqual([
      122.72, 122.72, 122.72, 81.81,
    ]);
  });

  test("gives the cents left over to the band cut", () => {
    const result = split(1000, tour, rule);

    expect(result.cut).toBe(100.03);
  });

  test("treats two engineers as two people with their own minimum", () => {
    const result = split(1000, [member(simon, 2), engineer(tobi, 1), engineer(kai, 1)], {
      cutPercent: 0,
      minimum: 300,
    });

    expect(amountOf(result, tobi)).toBe(300);
    expect(amountOf(result, kai)).toBe(300);
    expect(amountOf(result, simon)).toBe(400);
  });
});

describe("playedGig", () => {
  const id = fakeId("gig");
  const rsvps = [
    { userId: simon, answer: "yes" as const },
    { userId: lena, answer: "no" as const },
    { userId: jonas, answer: "yes" as const },
    { userId: kai, answer: "yes" as const },
  ];
  const members = [simon, lena, jonas, mara].map((userId) => ({ id: userId }));

  test("counts the members who said yes and the sound engineer", () => {
    const played = playedGig(
      { id, rsvps, tech: { soundEngineer: { id: tobi }, houseEngineer: false } },
      members,
    );

    expect(played).toStrictEqual({
      id,
      engineerId: tobi,
      played: [simon, jonas, tobi],
      former: [],
    });
  });

  test("names nobody for a gig that isn't confirmed", () => {
    const played = playedGig(
      { id, rsvps, tech: { soundEngineer: { id: tobi }, houseEngineer: false } },
      members,
      false,
    );

    expect(played).toStrictEqual({ id, engineerId: tobi, played: [], former: [] });
  });

  test("leaves out a house engineer", () => {
    const played = playedGig(
      { id, rsvps, tech: { soundEngineer: null, houseEngineer: true } },
      members,
    );

    expect(played).toStrictEqual({ id, engineerId: null, played: [simon, jonas], former: [] });
  });
});

describe("shareUnits", () => {
  const dresden = fakeId("gig");
  const erfurt = fakeId("gig");

  test("counts one unit per gig played and the gigs each engineer mixed", () => {
    const units = shareUnits([
      { id: dresden, engineerId: tobi, played: [simon, mara, tobi] },
      { id: erfurt, engineerId: tobi, played: [simon, tobi] },
    ]);

    expect(units).toStrictEqual([
      { id: simon, units: 2, mixed: 0 },
      { id: mara, units: 1, mixed: 0 },
      { id: tobi, units: 2, mixed: 2 },
    ]);
  });

  test("counts an engineer the gig names as a member on another gig", () => {
    const units = shareUnits([
      { id: dresden, engineerId: tobi, played: [tobi] },
      { id: erfurt, engineerId: kai, played: [kai, tobi] },
    ]);

    expect(units).toStrictEqual([
      { id: tobi, units: 2, mixed: 1 },
      { id: kai, units: 1, mixed: 1 },
    ]);
  });
});

describe("candidates", () => {
  test("offers every member and the gig's engineer", () => {
    const offered = candidates({ id: fakeId("gig"), engineerId: tobi, played: [] }, [simon, lena]);

    expect(offered).toStrictEqual([simon, lena, tobi]);
  });
});

describe("togglePlayer", () => {
  const gigId = fakeId("gig");
  const gigs = [{ id: gigId, engineerId: tobi, played: [lena, tobi] }];

  test("adds a person in the order the gig offers them", () => {
    const toggled = togglePlayer(gigs, { gigId, userId: simon, on: true }, [simon, lena]);

    expect(toggled[0]?.played).toStrictEqual([simon, lena, tobi]);
  });

  test("removes a person who did not play", () => {
    const toggled = togglePlayer(gigs, { gigId, userId: tobi, on: false }, [simon, lena]);

    expect(toggled[0]?.played).toStrictEqual([lena]);
  });
});

describe("splitPreview", () => {
  test("pairs each person's units with their share", () => {
    const gigId = fakeId("gig");

    const preview = splitPreview(
      200,
      [{ id: gigId, engineerId: tobi, played: [simon, tobi] }],
      rule,
    );

    expect(preview.lines).toStrictEqual([
      { id: simon, units: 1, mixed: 0, amount: 30, atMinimum: false },
      { id: tobi, units: 1, mixed: 1, amount: 150, atMinimum: true },
    ]);
  });
});

describe("equalShare", () => {
  test.for([
    { amounts: [150.53, 150.53], expected: 150.53 },
    { amounts: [150, 52.5], expected: null },
    { amounts: [], expected: null },
  ])("finds the one amount in $amounts", ({ amounts, expected }) => {
    expect(equalShare(amounts)).toBe(expected);
  });
});

describe("settledShortfall", () => {
  test.for([
    { profit: 384.71, bandCut: 83.65, amounts: [150.53, 150.53], expected: 0 },
    { profit: -80, bandCut: 0, amounts: [150, 0], expected: 230 },
    { profit: 100, bandCut: 10, amounts: [150, 0, 0], expected: 60 },
  ])(
    "finds $expected the band covered on a profit of $profit",
    ({ profit, bandCut, amounts, expected }) => {
      const shares = amounts.map((amount) => ({ amount }));

      expect(settledShortfall({ bandCut, shares }, profit)).toBe(expected);
    },
  );
});
