import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { buildGigAccommodation, buildMember } from "#lib/testing/fixtures.js";
import { buildLodging } from "#lib/testing/hospitalityFixtures.js";

import {
  bedCount,
  guestCandidates,
  hasAccommodation,
  membersWithIds,
  moveGuest,
  otherSpotLabels,
  spotLabel,
  spotOf,
  unplacedMembers,
} from "./accommodation";

const yes = (userId: string) => ({ userId, answer: "yes" as const });
const no = (userId: string) => ({ userId, answer: "no" as const });

describe("hasAccommodation", () => {
  test.for([
    { name: "nothing is planned", notNeeded: false, spots: 0, expected: false },
    { name: "it is not needed", notNeeded: true, spots: 0, expected: true },
    { name: "a spot exists", notNeeded: false, spots: 1, expected: true },
  ])("is $expected when $name", ({ notNeeded, spots, expected }) => {
    const accommodation = buildGigAccommodation({
      notNeeded,
      spots: Array.from({ length: spots }, () => buildLodging()),
    });

    const result = hasAccommodation(accommodation);

    expect(result).toBe(expected);
  });
});

describe("unplacedMembers", () => {
  test("lists the members who said yes and sleep nowhere", () => {
    const [placed, unplaced, declined] = [
      faker.string.uuid(),
      faker.string.uuid(),
      faker.string.uuid(),
    ];
    const accommodation = buildGigAccommodation({
      spots: [buildLodging({ guestIds: [placed] })],
    });

    const result = unplacedMembers(accommodation, [yes(placed), yes(unplaced), no(declined)]);

    expect(result).toStrictEqual([unplaced]);
  });

  test("is empty when no accommodation is needed", () => {
    const accommodation = buildGigAccommodation({ notNeeded: true });

    const result = unplacedMembers(accommodation, [yes(faker.string.uuid())]);

    expect(result).toStrictEqual([]);
  });
});

describe("bedCount", () => {
  test("adds the beds of every spot and counts an unknown number as none", () => {
    const accommodation = buildGigAccommodation({
      spots: [buildLodging({ beds: 3 }), buildLodging({ beds: null }), buildLodging({ beds: 2 })],
    });

    const result = bedCount(accommodation);

    expect(result).toBe(5);
  });
});

describe("spotOf", () => {
  test("finds the spot a member sleeps in", () => {
    const member = faker.string.uuid();
    const spot = buildLodging({ guestIds: [member] });
    const accommodation = buildGigAccommodation({ spots: [buildLodging(), spot] });

    const result = spotOf(accommodation, member);

    expect(result).toStrictEqual(spot);
  });

  test("returns undefined for a member without a spot", () => {
    const accommodation = buildGigAccommodation({ spots: [buildLodging()] });

    const result = spotOf(accommodation, faker.string.uuid());

    expect(result).toBeUndefined();
  });
});

describe("spotLabel", () => {
  const labels = {
    type: (type: string) => `type:${type}`,
    numbered: (number: number) => `#${number}`,
  };

  test.for([
    { name: "the name", spot: { name: "Bei Anna", type: "hotel" }, expected: "Bei Anna" },
    { name: "the type without a name", spot: { name: "", type: "hotel" }, expected: "type:hotel" },
    { name: "the number without a type", spot: { name: "", type: "" }, expected: "#2" },
    { name: "the number for no type", spot: { name: "", type: null }, expected: "#2" },
  ])("uses $name", ({ spot, expected }) => {
    const result = spotLabel(spot, 1, labels);

    expect(result).toBe(expected);
  });
});

describe("membersWithIds", () => {
  test("keeps the members whose id is listed, in member order", () => {
    const [first, second, third] = [buildMember(), buildMember(), buildMember()];

    const result = membersWithIds([first, second, third], [third.id, first.id]);

    expect(result).toStrictEqual([first, third]);
  });
});

describe("moveGuest", () => {
  const member = faker.string.uuid();
  const other = faker.string.uuid();

  test("moves a member into the chosen spot and out of every other", () => {
    const spots = [{ guestIds: [member, other] }, { guestIds: [] }];

    moveGuest(spots, 1, member);

    expect(spots).toStrictEqual([{ guestIds: [other] }, { guestIds: [member] }]);
  });

  test("takes a member out of the spot they already sleep in", () => {
    const spots = [{ guestIds: [other, member] }];

    moveGuest(spots, 0, member);

    expect(spots).toStrictEqual([{ guestIds: [other] }]);
  });
});

describe("guestCandidates", () => {
  test("offers the members who said yes or already sleep somewhere", () => {
    const [coming, placed, declined, silent] = [
      buildMember(),
      buildMember(),
      buildMember(),
      buildMember(),
    ];

    const result = guestCandidates(
      [coming, placed, declined, silent],
      [yes(coming.id), no(declined.id), no(placed.id)],
      [{ guestIds: [placed.id] }],
    );

    expect(result).toStrictEqual([coming, placed]);
  });

  test("offers only the member themselves when they may not place others", () => {
    const [self, other] = [buildMember(), buildMember()];

    const result = guestCandidates([self, other], [yes(self.id), yes(other.id)], [], self.id);

    expect(result).toStrictEqual([self]);
  });
});

describe("otherSpotLabels", () => {
  test("names the other spot each member already sleeps in", () => {
    const [here, there] = [faker.string.uuid(), faker.string.uuid()];
    const spots = [
      { guestIds: [here], name: "A" },
      { guestIds: [there], name: "B" },
    ];

    const result = otherSpotLabels(spots, 0, (spot) => spot.name);

    expect(result).toStrictEqual({ [there]: "B" });
  });
});
