import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { buildCar, buildGigTech, buildGigTravel, buildMember } from "#lib/testing/fixtures.js";

import { headcount } from "./gig";

const answers = (...list: ("yes" | "no")[]) =>
  list.map((answer) => ({ userId: faker.string.uuid(), answer, answeredBy: null }));

describe("headcount", () => {
  const engineer = buildMember();

  test.for([
    {
      name: "counts the Zusagen",
      rsvps: answers("yes", "yes", "yes"),
      soundEngineer: null,
      expected: 3,
    },
    {
      name: "leaves out the Absagen",
      rsvps: answers("yes", "no"),
      soundEngineer: null,
      expected: 1,
    },
    {
      name: "adds a sound engineer person",
      rsvps: answers("yes", "yes"),
      soundEngineer: engineer,
      expected: 3,
    },
    { name: "is zero without Zusagen", rsvps: [], soundEngineer: null, expected: 0 },
  ])("$name", ({ rsvps, soundEngineer, expected }) => {
    const tech = buildGigTech({ soundEngineer });

    expect(headcount({ rsvps, tech, travel: buildGigTravel() })).toBe(expected);
  });

  test("leaves out the house engineer", () => {
    const tech = buildGigTech({ soundEngineer: null, houseEngineer: true });

    expect(headcount({ rsvps: answers("yes"), tech, travel: buildGigTravel() })).toBe(1);
  });

  test("counts a passenger who is coming only once", () => {
    const car = buildCar();
    const rsvps = answers("yes", "yes", "yes");
    const seated = rsvps.slice(0, 1).map(({ userId }) => ({ carId: car.id, userId }));
    const travel = buildGigTravel({ cars: [car], passengers: seated });

    const people = headcount({ rsvps, tech: buildGigTech({ soundEngineer: null }), travel });

    expect(people).toBe(3);
  });

  test("adds a passenger who has not said yes", () => {
    const car = buildCar();
    const travel = buildGigTravel({
      cars: [car],
      passengers: [{ carId: car.id, userId: faker.string.uuid() }],
    });

    const people = headcount({
      rsvps: answers("yes", "yes"),
      tech: buildGigTech({ soundEngineer: null }),
      travel,
    });

    expect(people).toBe(3);
  });
});
