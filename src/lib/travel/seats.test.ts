import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { buildCar } from "#lib/testing/fixtures.js";

import { currentPassengers, passengerIds, seatChoice, unseated } from "./seats";

const [me, other] = [faker.string.uuid(), faker.string.uuid()];

describe("passengerIds", () => {
  test("lists who sits in a car", () => {
    const [van, golf] = [buildCar(), buildCar()];
    const passengers = [
      { carId: van.id, userId: me },
      { carId: golf.id, userId: other },
    ];

    const ids = passengerIds(passengers, van.id);

    expect(ids).toStrictEqual([me]);
  });
});

describe("currentPassengers", () => {
  test("drops seats in cars the gig no longer uses", () => {
    const [van, gone] = [buildCar(), buildCar()];
    const kept = { carId: van.id, userId: me };

    const passengers = currentPassengers([van], [kept, { carId: gone.id, userId: other }]);

    expect(passengers).toStrictEqual([kept]);
  });
});

describe("seatChoice", () => {
  const van = buildCar({ seats: 2 });
  const golf = buildCar({ seats: 1 });
  const open = buildCar({ seats: null });

  test.for([
    { name: "mine when I sit in it", car: van, seated: [[van.id, me]], expected: "mine" },
    { name: "join when I sit nowhere", car: van, seated: [], expected: "join" },
    { name: "switch when I sit elsewhere", car: van, seated: [[golf.id, me]], expected: "switch" },
    {
      name: "full when every seat is taken",
      car: golf,
      seated: [[golf.id, other]],
      expected: "full",
    },
    {
      name: "join a car without a seat count",
      car: open,
      seated: [[open.id, other]],
      expected: "join",
    },
  ] as const)("is $name", ({ car, seated, expected }) => {
    const passengers = seated.map(([carId, userId]) => ({ carId, userId }));

    const choice = seatChoice(passengers, car, me);

    expect(choice).toBe(expected);
  });
});

describe("unseated", () => {
  test("lists the people coming without a seat", () => {
    const van = buildCar();

    const missing = unseated([me, other], [{ carId: van.id, userId: me }]);

    expect(missing).toStrictEqual([other]);
  });
});
