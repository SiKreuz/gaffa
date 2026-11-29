import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { carIdSchema, gigIdSchema, userIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message, notFound, postedId, routeId, signedInUser } from "#lib/server/forms.js";

import { placePassengerInputSchema } from "../travel.schema";
import { leaveCar, removePassenger, takeSeat } from "./seat.service";
import type { SeatResult } from "./seat.service";

type GigEvent = RequestEvent<{ id: string }>;

const gigOf = (event: GigEvent) => routeId(gigIdSchema, event.params.id, "gig");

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
  const carId = postedId(carIdSchema, await event.request.formData(), "carId");
  const seat = { gigId: gigOf(event), carId, userId: user.id };
  return seatOutcome(await takeSeat(getDb(), seat, { respectSeats: true }));
}

async function leaveCarAction(event: GigEvent) {
  const user = signedInUser(event.locals);
  await leaveCar(getDb(), { gigId: gigOf(event), userId: user.id });
  return saved;
}

async function placePassengerAction(event: GigEvent) {
  const formData = await event.request.formData();
  const seat = {
    gigId: gigOf(event),
    carId: postedId(carIdSchema, formData, "carId"),
    userId: postedId(userIdSchema, formData, "userId"),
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
