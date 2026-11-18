import { gigPeople } from "#lib/gig/server/gigPeople.service.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

export type SeatResult = "seated" | "full" | "notFound" | "memberNotFound";

type Seat = { gigId: string; carId: string; userId: string };

type SeatedCar = { id: string; seats: number | null };

async function carsOf(tx: Tx, gigId: string): Promise<SeatedCar[]> {
  const gig = await tx.orm.Gig.where({ id: gigId })
    .select("tourId", "ownTravel")
    .include("cars", (link) => link.include("car"))
    .include("tour", (tour) => tour.select("id").include("cars", (link) => link.include("car")))
    .first();
  if (gig === null) {
    return [];
  }
  const inherited = gig.tour !== null && gig.ownTravel === 0;
  const links = inherited && gig.tour ? gig.tour.cars : gig.cars;
  return links.map(({ car }) => ({ id: car.id, seats: car.seats }));
}

export function takeSeat(
  db: Db,
  { gigId, carId, userId }: Seat,
  { respectSeats = false } = {},
): Promise<SeatResult> {
  return transaction(db, async (tx) => {
    const car = (await carsOf(tx, gigId)).find((candidate) => candidate.id === carId);
    if (car === undefined) {
      return "notFound";
    }
    if (!(await gigPeople(tx, gigId, [userId])).has(userId)) {
      return "memberNotFound";
    }
    const seated = await tx.orm.CarPassenger.where({ gigId, carId }).select("userId").all();
    if (seated.some((seat) => seat.userId === userId)) {
      return "seated";
    }
    if (respectSeats && car.seats !== null && seated.length >= car.seats) {
      return "full";
    }
    await tx.orm.CarPassenger.where({ gigId, userId }).deleteAll();
    await tx.orm.CarPassenger.create({ gigId, carId, userId });
    return "seated";
  });
}

export async function leaveCar(db: Db, { gigId, userId }: Omit<Seat, "carId">): Promise<void> {
  await transaction(db, async (tx) => {
    await tx.orm.CarPassenger.where({ gigId, userId }).deleteAll();
  });
}

export async function removePassenger(db: Db, seat: Seat): Promise<void> {
  await transaction(db, async (tx) => {
    await tx.orm.CarPassenger.where(seat).deleteAll();
  });
}

export async function releasePassenger(tx: Tx, gigId: string, userId: string): Promise<void> {
  await tx.orm.CarPassenger.where({ gigId, userId }).deleteAll();
}
