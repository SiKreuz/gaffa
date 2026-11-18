import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message, notFound, postedId, signedInUser } from "#lib/server/forms.js";

import { placePassengerInputSchema } from "../travel.schema";
import { leaveCar, removePassenger, takeSeat } from "./seat.service";
import type { SeatResult } from "./seat.service";

type GigEvent = RequestEvent<{ id: string }>;

const section = "travel";
const saved = { section, success: true as const };

function seatOutcome(result: SeatResult) {
  if (result === "notFound") {
    notFound("car");
  }
  if (result === "memberNotFound") {
    notFound("user");
  }
  return result === "full" ? fail(400, failure(message("carFull"), section)) : saved;
}

async function takeSeatAction(event: GigEvent) {
  const user = signedInUser(event.locals);
  const carId = postedId(await event.request.formData(), "carId");
  const seat = { gigId: event.params.id, carId, userId: user.id };
  return seatOutcome(await takeSeat(getDb(), seat, { respectSeats: true }));
}

async function leaveCarAction(event: GigEvent) {
  const user = signedInUser(event.locals);
  await leaveCar(getDb(), { gigId: event.params.id, userId: user.id });
  return saved;
}

async function placePassengerAction(event: GigEvent) {
  const formData = await event.request.formData();
  const seat = {
    gigId: event.params.id,
    carId: postedId(formData, "carId"),
    userId: postedId(formData, "userId"),
  };
  const result = parseForm(placePassengerInputSchema, formData);
  if (!result.success) {
    return fail(400, invalid(result, section));
  }
  if (!result.data.seated) {
    await removePassenger(getDb(), seat);
    return saved;
  }
  return seatOutcome(await takeSeat(getDb(), seat));
}

export const seatActions = {
  takeSeat: takeSeatAction,
  leaveCar: leaveCarAction,
  placePassenger: placePassengerAction,
};
