import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { candidates, namedPeople, playedGig } from "./split";

const simon = fakeId("user");
const lena = fakeId("user");
const tobi = fakeId("user");
const removed = { id: fakeId("user"), name: "Kai" };

describe("a removed member who said yes", () => {
  test("counts as having played and keeps their name", () => {
    const id = fakeId("gig");
    const rsvps = [
      { userId: simon, answer: "yes" as const },
      { userId: lena, answer: "no" as const },
    ];

    const played = playedGig(
      { id, rsvps, tech: { soundEngineer: null, houseEngineer: false }, engineerShare: null },
      [{ id: simon }, { id: lena }],
      true,
      [removed],
    );

    expect(played).toStrictEqual({
      id,
      engineerId: null,
      engineerShare: null,
      played: [simon, removed.id],
      former: [removed],
    });
  });

  test("is offered on that gig", () => {
    const gig = { id: fakeId("gig"), engineerId: tobi, played: [], former: [removed] };

    const offered = candidates(gig, [simon, lena]);

    expect(offered).toStrictEqual([simon, lena, removed.id, tobi]);
  });

  test("is named once among the people", () => {
    const people = [{ id: simon, name: "Simon" }];
    const gig = { id: fakeId("gig"), engineerId: null, played: [], former: [removed] };

    const named = namedPeople(people, [gig, { ...gig, id: fakeId("gig") }]);

    expect(named).toStrictEqual([...people, removed]);
  });
});
