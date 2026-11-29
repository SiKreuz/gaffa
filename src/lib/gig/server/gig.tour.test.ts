import { describe, expect } from "vitest";

import type { GigId, TourId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import {
  buildCarInput,
  buildGigBasicsInput,
  buildTourInput,
  buildTourTravelInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { createTour, getTour, updateTourTravel } from "#lib/tour/server/tour.service.js";
import type { TourTravelInput } from "#lib/tour/tour.schema.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { getGig, updateBasics } from "./gig.service";

type InsertGig = () => Promise<{ id: GigId; title: string; date: string }>;

async function insertTour(db: Db, travel: Partial<TourTravelInput> = {}) {
  const carId = await createCar(db, buildCarInput());
  const input = buildTourTravelInput({ carIds: [carId], ...travel });
  const id = await createTour(db, buildTourInput());
  await updateTourTravel(db, id, input);
  return { id, travel: input };
}

async function moveTo(
  db: Db,
  gig: { id: GigId; title: string; date: string },
  tourId: TourId | null,
) {
  await updateBasics(db, gig.id, buildGigBasicsInput({ title: gig.title, date: gig.date, tourId }));
}

async function travelOf(db: Db, id: GigId) {
  const travel = (await getGig(db, id))?.travel;
  return (
    travel && {
      petrolPrice: travel.petrolPrice,
      dieselPrice: travel.dieselPrice,
      carIds: travel.cars.map((car) => car.id),
      ownTravel: travel.ownTravel,
    }
  );
}

async function insertGigWithTravel(db: Db, insertGig: InsertGig) {
  const gig = await insertGig();
  const carId = await createCar(db, buildCarInput());
  const travel = buildTravelInput({ carIds: [carId] });
  await updateTravel(db, gig.id, travel);
  return { gig, travel };
}

describe("changing a gig's tour", () => {
  test("keeps the tour's travel when an inheriting gig leaves", async ({ db, insertGig }) => {
    const tour = await insertTour(db);
    const gig = await insertGig();
    await moveTo(db, gig, tour.id);

    await moveTo(db, gig, null);
    const travel = await travelOf(db, gig.id);

    expect(travel).toStrictEqual({ ...tour.travel, ownTravel: false });
  });

  test("keeps the gig's own travel when it leaves with an override", async ({ db, insertGig }) => {
    const tour = await insertTour(db);
    const gig = await insertGig();
    await moveTo(db, gig, tour.id);
    const carId = await createCar(db, buildCarInput());
    const own = buildTravelInput({ carIds: [carId], ownTravel: true });
    await updateTravel(db, gig.id, own);

    await moveTo(db, gig, null);
    const travel = await travelOf(db, gig.id);

    expect(travel).toMatchObject({ petrolPrice: own.petrolPrice, carIds: [carId] });
  });

  test("seeds a tour without travel from the first gig that joins", async ({ db, insertGig }) => {
    const tourId = await createTour(db, buildTourInput());
    const { gig, travel } = await insertGigWithTravel(db, insertGig);

    await moveTo(db, gig, tourId);
    const tour = await getTour(db, tourId);
    const inherited = await travelOf(db, gig.id);

    expect(tour?.travel.cars.map((car) => car.id)).toStrictEqual(travel.carIds);
    expect(inherited).toMatchObject({ petrolPrice: travel.petrolPrice, ownTravel: false });
  });

  test("follows the tour when the gig has the same travel", async ({ db, insertGig }) => {
    const { gig, travel } = await insertGigWithTravel(db, insertGig);
    const { carIds, petrolPrice, dieselPrice } = travel;
    const tour = await insertTour(db, { carIds, petrolPrice, dieselPrice });

    await moveTo(db, gig, tour.id);
    const inherited = await travelOf(db, gig.id);

    expect(inherited?.ownTravel).toBe(false);
  });

  test("keeps different travel of a joining gig as its override", async ({ db, insertGig }) => {
    const tour = await insertTour(db);
    const { gig, travel } = await insertGigWithTravel(db, insertGig);

    await moveTo(db, gig, tour.id);
    const own = await travelOf(db, gig.id);

    expect(own).toMatchObject({
      petrolPrice: travel.petrolPrice,
      carIds: travel.carIds,
      ownTravel: true,
    });
  });

  test("follows the tour when the joining gig has no travel", async ({ db, insertGig }) => {
    const tour = await insertTour(db);
    const gig = await insertGig();

    await moveTo(db, gig, tour.id);
    const inherited = await travelOf(db, gig.id);

    expect(inherited).toStrictEqual({ ...tour.travel, ownTravel: false });
  });

  test("keeps an override when the gig moves to another tour", async ({ db, insertGig }) => {
    const first = await insertTour(db);
    const second = await insertTour(db);
    const gig = await insertGig();
    await moveTo(db, gig, first.id);
    const carId = await createCar(db, buildCarInput());
    await updateTravel(db, gig.id, buildTravelInput({ carIds: [carId], ownTravel: true }));

    await moveTo(db, gig, second.id);
    const own = await travelOf(db, gig.id);

    expect(own).toMatchObject({ carIds: [carId], ownTravel: true });
  });

  test("leaves the travel alone when the tour stays", async ({ db, insertGig }) => {
    const tour = await insertTour(db);
    const gig = await insertGig();
    await moveTo(db, gig, tour.id);
    await updateTravel(db, gig.id, buildTravelInput({ ownTravel: true }));

    await moveTo(db, gig, tour.id);
    const travel = await travelOf(db, gig.id);

    expect(travel?.ownTravel).toBe(true);
  });

  test("saves the basics without a tour that no longer exists", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const saved = await updateBasics(
      db,
      id,
      buildGigBasicsInput({ date: "2027-05-01", tourId: fakeId("tour") }),
    );
    const gig = await getGig(db, id);

    expect(saved).toBe("saved");
    expect(gig?.basics.tourId).toBeNull();
  });
});
