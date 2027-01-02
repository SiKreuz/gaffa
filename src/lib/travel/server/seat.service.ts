import { gigPeople } from "#lib/gig/server/gigPeople.service.js";
import { carIdSchema, gigIdSchema } from "#lib/ids.js";
import type { CarId, GigId, UserId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

export type SeatResult = "seated" | "full" | "notFound" | "memberNotFound";

type Seat = { gigId: GigId; carId: CarId; userId: UserId };

type SeatedCar = { id: CarId; seats: number | null };

async function carsOf(tx: Tx, gigId: GigId): Promise<SeatedCar[]> {
  const gig = await tx.orm.Gig.where({ id: gigId })
    .select("tourId", "ownTravel")
    .include("cars", (link) => link.include("car"))
    .include("tour", (tour) => tour.select("id").include("cars", (link) => link.include("car")))
    .first();
  if (gig === null) {
    return [];
  }
  const inherited = gig.tour !== null && !gig.ownTravel;
  const links = inherited && gig.tour ? gig.tour.cars : gig.cars;
  return links.map(({ car }) => ({ id: carIdSchema.parse(car.id), seats: car.seats }));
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

export async function releasePassenger(
  tx: Tx,
  gigIds: readonly GigId[],
  userId: UserId,
): Promise<void> {
  await tx.orm.CarPassenger.where({ userId })
    .where((place) => place.gigId.in([...gigIds]))
    .deleteAll();
}

async function inUsedCar(tx: Tx, { gigId, carId }: Omit<Seat, "userId">): Promise<boolean> {
  return (await carsOf(tx, gigId)).some((car) => car.id === carId);
}

async function visibleSeatGigs(tx: Tx, userId: UserId, gigIds: GigId[]): Promise<Set<GigId>> {
  const rows = await tx.orm.CarPassenger.where({ userId })
    .where((seat) => seat.gigId.in(gigIds))
    .all();
  const seats = rows.map((row) => ({
    gigId: gigIdSchema.parse(row.gigId),
    carId: carIdSchema.parse(row.carId),
  }));
  const checked = await Promise.all(
    seats.map(async (seat) => ({ gigId: seat.gigId, used: await inUsedCar(tx, seat) })),
  );
  const hidden = checked.filter((seat) => !seat.used).map((seat) => seat.gigId);
  await tx.orm.CarPassenger.where({ userId })
    .where((seat) => seat.gigId.in(hidden))
    .deleteAll();
  return new Set(checked.filter((seat) => seat.used).map((seat) => seat.gigId));
}

export async function handOverSeats(tx: Tx, fromId: UserId, toId: UserId): Promise<void> {
  const seats = (await tx.orm.CarPassenger.where({ userId: fromId }).all()).map((seat) => ({
    gigId: gigIdSchema.parse(seat.gigId),
    carId: seat.carId,
  }));
  await tx.orm.CarPassenger.where({ userId: fromId }).deleteAll();
  const takenGigs = await visibleSeatGigs(
    tx,
    toId,
    seats.map((seat) => seat.gigId),
  );
  await tx.orm.CarPassenger.createAndCount(
    seats
      .filter((seat) => !takenGigs.has(seat.gigId))
      .map(({ gigId, carId }) => ({ gigId, carId, userId: toId })),
  );
}
