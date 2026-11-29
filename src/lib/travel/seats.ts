import type { CarId, UserId } from "#lib/ids.js";

export type Passenger = { carId: CarId; userId: UserId };

export type SeatChoice = "mine" | "join" | "switch" | "full";

export function passengerIds(passengers: readonly Passenger[], carId: CarId): UserId[] {
  return passengers.filter((passenger) => passenger.carId === carId).map((seat) => seat.userId);
}

export function currentPassengers(
  cars: readonly { id: CarId }[],
  passengers: readonly Passenger[],
): Passenger[] {
  const carIds = new Set(cars.map((car) => car.id));
  return passengers.filter((passenger) => carIds.has(passenger.carId));
}

export function seatChoice(
  passengers: readonly Passenger[],
  car: { id: CarId; seats: number | null },
  userId: UserId,
): SeatChoice {
  const inCar = passengerIds(passengers, car.id);
  if (inCar.includes(userId)) {
    return "mine";
  }
  if (car.seats !== null && inCar.length >= car.seats) {
    return "full";
  }
  return passengers.some((passenger) => passenger.userId === userId) ? "switch" : "join";
}

export function unseated(coming: readonly UserId[], passengers: readonly Passenger[]): UserId[] {
  const seated = new Set(passengers.map((passenger) => passenger.userId));
  return coming.filter((userId) => !seated.has(userId));
}
