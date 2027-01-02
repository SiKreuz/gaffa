import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { playedGig } from "./split";

const simon = fakeId("user");
const lena = fakeId("user");
const jonas = fakeId("user");
const mara = fakeId("user");
const tobi = fakeId("user");
const kai = fakeId("user");

describe("playedGig", () => {
  const id = fakeId("gig");
  const rsvps = [
    { userId: simon, answer: "yes" as const },
    { userId: lena, answer: "no" as const },
    { userId: jonas, answer: "yes" as const },
    { userId: kai, answer: "yes" as const },
  ];
  const members = [simon, lena, jonas, mara].map((userId) => ({ id: userId }));

  const mixedBy = (...amounts: number[]) => ({
    id,
    rsvps,
    tech: { soundEngineers: [{ id: tobi }], houseEngineer: false },
    engineerShares: amounts.map((amount) => ({ userId: tobi, amount })),
  });

  test("counts the members who said yes and the sound engineer", () => {
    const played = playedGig(mixedBy(), members);

    expect(played).toStrictEqual({
      id,
      engineers: [{ id: tobi, share: null }],
      played: [simon, jonas, tobi],
      former: [],
    });
  });

  test("names nobody for a gig that isn't confirmed", () => {
    const played = playedGig(mixedBy(), members, false);

    expect(played).toStrictEqual({
      id,
      engineers: [{ id: tobi, share: null }],
      played: [],
      former: [],
    });
  });

  test("carries the engineer's fixed share", () => {
    const played = playedGig(mixedBy(120), members);

    expect(played.engineers).toStrictEqual([{ id: tobi, share: 120 }]);
  });

  test("leaves out a house engineer and a fixed share", () => {
    const played = playedGig(
      {
        id,
        rsvps,
        tech: { soundEngineers: [{ id: tobi }], houseEngineer: true },
        engineerShares: [{ userId: tobi, amount: 120 }],
      },
      members,
    );

    expect(played).toStrictEqual({
      id,
      engineers: [],
      played: [simon, jonas],
      former: [],
    });
  });
});
