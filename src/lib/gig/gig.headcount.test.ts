import { describe, expect, test } from "vitest";

import { buildCar, buildGigTech, buildGigTravel, buildMember } from "#lib/testing/fixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { headcount } from "./gig";

const answers = (...list: ("yes" | "no")[]) =>
  list.map((answer) => ({ userId: fakeId("user"), answer, answeredBy: null }));

describe("headcount", () => {
  const engineer = buildMember();

  test.for([
    {
      name: "counts the Zusagen",
      rsvps: answers("yes", "yes", "yes"),
      soundEngineers: [],
      expected: 3,
    },
    {
      name: "leaves out the Absagen",
      rsvps: answers("yes", "no"),
      soundEngineers: [],
      expected: 1,
    },
    {
      name: "adds a sound engineer person",
      rsvps: answers("yes", "yes"),
      soundEngineers: [engineer],
      expected: 3,
    },
    {
      name: "adds every sound engineer",
      rsvps: answers("yes"),
      soundEngineers: [engineer, buildMember()],
      expected: 3,
    },
    { name: "is zero without Zusagen", rsvps: [], soundEngineers: [], expected: 0 },
  ])("$name", ({ rsvps, soundEngineers, expected }) => {
    const tech = buildGigTech({ soundEngineers });

    expect(headcount({ rsvps, tech, travel: buildGigTravel() })).toBe(expected);
  });

  test("leaves out the house engineer", () => {
    const tech = buildGigTech({ soundEngineers: [], houseEngineer: true });

    expect(headcount({ rsvps: answers("yes"), tech, travel: buildGigTravel() })).toBe(1);
  });

  test("counts a passenger who is coming only once", () => {
    const car = buildCar();
    const rsvps = answers("yes", "yes", "yes");
    const seated = rsvps.slice(0, 1).map(({ userId }) => ({ carId: car.id, userId }));
    const travel = buildGigTravel({ cars: [car], passengers: seated });

    const people = headcount({ rsvps, tech: buildGigTech({ soundEngineers: [] }), travel });

    expect(people).toBe(3);
  });

  test("adds a passenger who has not said yes", () => {
    const car = buildCar();
    const travel = buildGigTravel({
      cars: [car],
      passengers: [{ carId: car.id, userId: fakeId("user") }],
    });

    const people = headcount({
      rsvps: answers("yes", "yes"),
      tech: buildGigTech({ soundEngineers: [] }),
      travel,
    });

    expect(people).toBe(3);
  });
});
