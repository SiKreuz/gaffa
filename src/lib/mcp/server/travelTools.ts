import { z } from "zod";

import type { GigDetail } from "#lib/gig/gig.types.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { carIdSchema, gigIdSchema, userIdSchema } from "#lib/ids.js";
import type { CarId, GigId } from "#lib/ids.js";
import { updateRoutes } from "#lib/travel/server/autoRoute.js";
import { listCars } from "#lib/travel/server/car.service.js";
import { removePassenger, takeSeat } from "#lib/travel/server/seat.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";
import { travelInputSchema } from "#lib/travel/travel.schema.js";

import { formInput, merged } from "./formInput";
import { done, refused, tool } from "./tool";
import type { ToolContext } from "./tool";

type Db = ToolContext["db"];

const euros = z.number().nonnegative().nullable();

const seat = z.object({
  carId: carIdSchema.describe("A car the gig uses (carIds)"),
  userId: userIdSchema.describe("A band member, or the gig's sound engineer"),
});

type Seat = z.output<typeof seat>;

function currentTravel(travel: GigDetail["travel"]) {
  return {
    distanceKm: travel.distanceKm,
    durationMin: travel.durationMin,
    returnKm: travel.returnKm,
    returnMin: travel.returnMin,
    petrolPrice: travel.petrolPrice,
    dieselPrice: travel.dieselPrice,
    tolls: travel.tolls,
    carIds: travel.cars.map((car) => car.id),
    ownTravel: travel.ownTravel,
  };
}

const seatRefusals = {
  notFound: "isn't a car this gig uses; add it to carIds first",
  memberNotFound: "isn't a band member or the gig's sound engineer",
} as const;

async function seatEveryone(
  db: Db,
  gigId: GigId,
  before: GigDetail["travel"]["passengers"],
  seats: Seat[],
) {
  const wanted = new Set(seats.map(({ carId, userId }) => `${carId}/${userId}`));
  const leaving = before.filter(({ carId, userId }) => !wanted.has(`${carId}/${userId}`));
  await Promise.all(leaving.map((passenger) => removePassenger(db, { gigId, ...passenger })));
  const results = await Promise.all(
    seats.map(async (taken) => ({ ...taken, result: await takeSeat(db, { gigId, ...taken }) })),
  );
  return results.flatMap(({ carId, userId, result }) =>
    result === "notFound" || result === "memberNotFound"
      ? [`${userId} in ${carId} ${seatRefusals[result]}.`]
      : [],
  );
}

async function unknownCar(db: Db, carIds: readonly CarId[] | undefined): Promise<boolean> {
  if (carIds === undefined) {
    return false;
  }
  const known = new Set((await listCars(db)).map((car) => car.id));
  return carIds.some((id) => !known.has(id));
}

type TravelChanges = {
  carIds?: CarId[];
  petrolPrice?: number | null;
  dieselPrice?: number | null;
  ownTravel?: boolean;
};

function ownTravelOf(gig: GigDetail, changes: TravelChanges): boolean {
  return gig.basics.tourId !== null && (changes.ownTravel ?? gig.travel.ownTravel);
}

function refusal(gig: GigDetail, changes: TravelChanges, seats: Seat[] | undefined) {
  const userIds = (seats ?? []).map((taken) => taken.userId);
  if (new Set(userIds).size !== userIds.length) {
    return "A person sits in one car only; list each userId once in seats.";
  }
  const ownCars = [changes.carIds, changes.petrolPrice, changes.dieselPrice].some(
    (field) => field !== undefined,
  );
  return gig.basics.tourId !== null && !ownTravelOf(gig, changes) && ownCars
    ? "This gig travels with its tour, which sets the cars and fuel prices. Pass ownTravel: true to give it its own."
    : undefined;
}

const setGigTravel = tool({
  name: "set_gig_travel",
  description:
    "Changes a gig's travel: the cars it uses (carIds from list_cars), petrol and diesel price per litre, tolls, and ownTravel (a tour gig uses the tour's cars unless true). Distances are routed automatically. `seats` replaces who sits in which car; Gaffa has no driver, so seat whoever drove in their car. Fields left out stay.",
  action: "logistics",
  input: z.object({
    gigId: gigIdSchema,
    carIds: z.array(carIdSchema).max(10).optional(),
    petrolPrice: euros.optional(),
    dieselPrice: euros.optional(),
    tolls: euros.optional(),
    ownTravel: z.boolean().optional(),
    seats: z.array(seat).max(30).optional(),
  }),
  plannedGig: ({ gigId }) => gigId,
  run: async ({ gigId, seats, ...changes }, { db }) => {
    const gig = await getGig(db, gigId);
    if (!gig) {
      return refused("Gig not found.");
    }
    const problem = refusal(gig, changes, seats);
    if (problem !== undefined) {
      return refused(problem);
    }
    if (await unknownCar(db, changes.carIds)) {
      return refused("A car was not found; use list_cars.");
    }
    const values = merged(currentTravel(gig.travel), changes);
    const parsed = formInput(travelInputSchema, {
      ...values,
      ownTravel: ownTravelOf(gig, changes),
    });
    if (!parsed.ok) {
      return parsed;
    }
    await updateTravel(db, gigId, parsed.data);
    await updateRoutes([gigId]);
    const problems = seats ? await seatEveryone(db, gigId, gig.travel.passengers, seats) : [];
    return problems.length === 0
      ? done({ gigId })
      : refused(`Travel saved, but these seats were refused: ${problems.join(" ")}`);
  },
});

export const travelTools = [setGigTravel];
