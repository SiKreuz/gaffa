import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { gigIdSchema, lodgingIdSchema, userIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import {
  invalid,
  message,
  notFound,
  postedId,
  routeId,
  sectionAction,
  signedInUser,
} from "#lib/server/forms.js";
import { can } from "#lib/user/permissions.js";

import {
  accommodationInputSchema,
  hospitalityInputSchema,
  placeGuestInputSchema,
} from "../hospitality.schema";
import {
  leaveLodging,
  placeGuest,
  removeGuest,
  updateAccommodation,
  updateHospitality,
} from "./hospitality.service";
import type { PlaceResult } from "./hospitality.service";

type GigEvent = RequestEvent<{ id: string }>;

const section = "accommodation";
const saved = { section, success: true as const };

const gigOf = (event: GigEvent) => routeId(gigIdSchema, event.params.id, "gig");

function placeOutcome(result: PlaceResult) {
  if (result === "notFound") {
    notFound("lodging");
  }
  if (result === "memberNotFound") {
    notFound("user");
  }
  return result === "full" ? fail(400, failure(message("lodgingFull"), section)) : saved;
}

async function accommodationAction(event: GigEvent) {
  const user = signedInUser(event.locals);
  const result = parseForm(accommodationInputSchema, await event.request.formData());
  if (!result.success) {
    return fail(400, invalid(result, section));
  }
  const onlyGuest = can(user.roles, "logistics") ? undefined : user.id;
  const outcome = await updateAccommodation(getDb(), gigOf(event), result.data, onlyGuest);
  if (outcome === "notFound") {
    notFound("gig");
  }
  if (outcome === "saved") {
    return saved;
  }
  const spots = outcome === "full" ? "lodgingFull" : "othersMoved";
  return fail(400, invalid({ errors: { spots }, values: {} }, section));
}

async function sleepHereAction(event: GigEvent) {
  const user = signedInUser(event.locals);
  const lodgingId = postedId(lodgingIdSchema, await event.request.formData(), "lodgingId");
  const placement = { gigId: gigOf(event), lodgingId, userId: user.id };
  return placeOutcome(await placeGuest(getDb(), placement, { respectBeds: true }));
}

async function leaveLodgingAction(event: GigEvent) {
  const user = signedInUser(event.locals);
  await leaveLodging(getDb(), { gigId: gigOf(event), userId: user.id });
  return saved;
}

async function placeGuestAction(event: GigEvent) {
  const formData = await event.request.formData();
  const placement = {
    gigId: gigOf(event),
    lodgingId: postedId(lodgingIdSchema, formData, "lodgingId"),
    userId: postedId(userIdSchema, formData, "userId"),
  };
  const result = parseForm(placeGuestInputSchema, formData);
  if (!result.success) {
    return fail(400, invalid(result, section));
  }
  if (!result.data.sleeps) {
    await removeGuest(getDb(), placement);
    return saved;
  }
  return placeOutcome(await placeGuest(getDb(), placement));
}

export const hospitalityActions = {
  hospitality: sectionAction("hospitality", hospitalityInputSchema, (id, data) =>
    updateHospitality(getDb(), id, data),
  ),
  accommodation: accommodationAction,
  sleepHere: sleepHereAction,
  leaveLodging: leaveLodgingAction,
  placeGuest: placeGuestAction,
};
