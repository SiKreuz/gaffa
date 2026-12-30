import { assert, describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { test } from "#lib/server/routeTesting.js";
import { buildCarInput, buildTravelInput } from "#lib/server/testing.js";

import { createCar } from "./car.service";
import { takeSeat } from "./seat.service";
import { seatActions } from "./seatActions";
import { updateTravel } from "./travel.service";

describe("seat actions", () => {
  test("refuse to join a full car with one click", async ({
    db,
    visit,
    insertGig,
    insertMember,
  }) => {
    const { id } = await insertGig();
    const [member, driver] = [await insertMember("logistics"), await insertMember()];
    const carId = await createCar(db, buildCarInput({ seats: 1 }));
    await updateTravel(db, id, buildTravelInput({ carIds: [carId] }));
    await takeSeat(db, { gigId: id, carId, userId: driver.id });

    const visited = await visit(
      {
        route: "/gigs/[id]",
        params: { id },
        search: "?/takeSeat",
        as: member.id,
        form: { carId },
      },
      seatActions.takeSeat,
    );
    const gig = await getGig(db, id);
    assert(gig);

    expect(visited).toMatchObject({ status: 400, reached: true });
    expect(gig.travel.passengers).toStrictEqual([{ carId, userId: driver.id }]);
  });

  test.for([
    ["viewer", [], 403],
    ["logistics", ["logistics"], 200],
  ] as const)(
    "answer a %s who places someone else",
    async ([, roles, status], { db, visit, insertGig, insertMember }) => {
      const { id } = await insertGig();
      const [member, passenger] = [await insertMember(...roles), await insertMember()];
      const carId = await createCar(db, buildCarInput());
      await updateTravel(db, id, buildTravelInput({ carIds: [carId] }));

      const visited = await visit(
        {
          route: "/gigs/[id]",
          params: { id },
          search: "?/placePassenger",
          as: member.id,
          form: { carId, userId: passenger.id, seated: "on" },
        },
        seatActions.placePassenger,
      );

      expect(visited).toMatchObject({ status, reached: status === 200 });
    },
  );
});
