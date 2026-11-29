import { describe, expect, test } from "vitest";

import type { LodgingId, UserId } from "#lib/ids.js";
import { buildGigAccommodation } from "#lib/testing/fixtures.js";
import { buildLodging } from "#lib/testing/hospitalityFixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { joinsFullSpot, movesOthers, sleepChoice } from "./accommodation";

const spotWith = (id: LodgingId | "", guestIds: UserId[]) => ({ id, guestIds });
const someone = (count: number) => Array.from({ length: count }, () => fakeId("user"));
const withBeds = (id: LodgingId | "", guestIds: UserId[], beds: number | null) => ({
  id,
  guestIds,
  beds,
});

describe("movesOthers", () => {
  const [self, other] = [fakeId("user"), fakeId("user")];
  const [hotel, bus] = [fakeId("lodging"), fakeId("lodging")];

  test.for([
    {
      name: "only the member themselves moves",
      before: [spotWith(hotel, [self, other]), spotWith(bus, [])],
      after: [spotWith(hotel, [other]), spotWith(bus, [self])],
      expected: false,
    },
    {
      name: "nobody moves",
      before: [spotWith(hotel, [other])],
      after: [spotWith(hotel, [other]), spotWith("", [])],
      expected: false,
    },
    {
      name: "a spot of someone else is removed",
      before: [spotWith(hotel, [other]), spotWith(bus, [])],
      after: [spotWith(bus, [])],
      expected: true,
    },
    {
      name: "a spot with only the member is removed",
      before: [spotWith(hotel, [self]), spotWith(bus, [other])],
      after: [spotWith(bus, [other])],
      expected: false,
    },
    {
      name: "someone else moves to another spot",
      before: [spotWith(hotel, [other]), spotWith(bus, [])],
      after: [spotWith(hotel, []), spotWith(bus, [other])],
      expected: true,
    },
    {
      name: "someone else is added",
      before: [spotWith(hotel, [])],
      after: [spotWith(hotel, [other])],
      expected: true,
    },
    {
      name: "someone else is removed from a spot that stays",
      before: [spotWith(hotel, [other])],
      after: [spotWith(hotel, [])],
      expected: true,
    },
    {
      name: "someone else is put into a new spot",
      before: [],
      after: [spotWith("", [other])],
      expected: true,
    },
  ])("is $expected when $name", ({ before, after, expected }) => {
    const result = movesOthers(before, after, self);

    expect(result).toBe(expected);
  });
});

describe("joinsFullSpot", () => {
  const self = fakeId("user");
  const [hotel, bus] = [fakeId("lodging"), fakeId("lodging")];

  test.for([
    {
      name: "the member joins a spot with a free bed",
      before: [withBeds(hotel, someone(1), 2)],
      after: [withBeds(hotel, [...someone(1), self], 2)],
      expected: false,
    },
    {
      name: "the member joins a full spot",
      before: [withBeds(hotel, someone(1), 1)],
      after: [withBeds(hotel, [...someone(1), self], 1)],
      expected: true,
    },
    {
      name: "the member stays in a spot that was already over full",
      before: [withBeds(hotel, [self, ...someone(2)], 2)],
      after: [withBeds(hotel, [self, ...someone(2)], 2)],
      expected: false,
    },
    {
      name: "the member joins a spot without counted beds",
      before: [withBeds(bus, someone(4), null)],
      after: [withBeds(bus, [...someone(4), self], null)],
      expected: false,
    },
    {
      name: "the member sleeps nowhere",
      before: [withBeds(hotel, [self], 1)],
      after: [withBeds(hotel, [], 1)],
      expected: false,
    },
  ])("is $expected when $name", ({ before, after, expected }) => {
    const result = joinsFullSpot(before, after, self);

    expect(result).toBe(expected);
  });
});

describe("sleepChoice", () => {
  const self = fakeId("user");

  test.for([
    {
      name: "mine when the member sleeps here",
      beds: 2,
      here: [self],
      elsewhere: [],
      expected: "mine",
    },
    {
      name: "join when the member sleeps nowhere",
      beds: 2,
      here: someone(1),
      elsewhere: [],
      expected: "join",
    },
    {
      name: "switch when the member sleeps elsewhere",
      beds: 2,
      here: [],
      elsewhere: [self],
      expected: "switch",
    },
    {
      name: "full when every bed is taken",
      beds: 1,
      here: someone(1),
      elsewhere: [],
      expected: "full",
    },
    {
      name: "join when beds are not counted",
      beds: null,
      here: someone(5),
      elsewhere: [],
      expected: "join",
    },
  ] as const)("is $expected: $name", ({ beds, here, elsewhere, expected }) => {
    const spot = buildLodging({ beds, guestIds: [...here] });
    const accommodation = buildGigAccommodation({
      spots: [spot, buildLodging({ guestIds: [...elsewhere] })],
    });

    const result = sleepChoice(accommodation, spot, self);

    expect(result).toBe(expected);
  });
});
