import { setTimeout as sleep } from "node:timers/promises";

import { isActionFailure } from "@sveltejs/kit";

import { clearRoutesAround } from "#lib/gig/server/gigTour.service.js";
import { gigIdSchema } from "#lib/ids.js";
import type { GigId, VenueId } from "#lib/ids.js";
import { currentDay } from "#lib/server/clock.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { routeId } from "#lib/server/forms.js";

import { refreshRoutes } from "./routeRefresh.service";
import { prepareVenue } from "./routing.service";

const patienceMs = 4000;
const geocoderGapMs = 1000;

let queue: Promise<void> = Promise.resolve();

function routing() {
  return { ...config, fetch, geocoderGapMs };
}

async function sweepAfter(previous: Promise<void>, gigIds: readonly GigId[]): Promise<void> {
  await previous;
  try {
    await refreshRoutes(getDb(), routing(), { today: currentDay(), gigIds });
  } catch (error: unknown) {
    console.error("Route refresh failed", error);
  }
}

async function prepareAfter(previous: Promise<void>, venueId: VenueId): Promise<void> {
  await previous;
  try {
    await prepareVenue(getDb(), routing(), venueId);
  } catch (error: unknown) {
    console.error("Venue preparation failed", error);
  }
}

export async function updateRoutes(gigIds: readonly GigId[] = []): Promise<void> {
  queue = sweepAfter(queue, gigIds);
  await Promise.race([queue, sleep(patienceMs)]);
}

export function prepareVenueInBackground(venueId: VenueId): void {
  queue = prepareAfter(queue, venueId);
}

export function withRoutes<Call extends { params: { id: string } }, Result>(
  action: (call: Call) => Promise<Result>,
) {
  return async (call: Call): Promise<Result> => {
    const result = await action(call);
    if (!isActionFailure(result)) {
      await updateRoutes([routeId(gigIdSchema, call.params.id, "gig")]);
    }
    return result;
  };
}

export async function rerouteAround(place: VenueId | null): Promise<void> {
  await clearRoutesAround(getDb(), place, currentDay());
  await updateRoutes();
}

export type AutoRoutes = {
  updateRoutes: typeof updateRoutes;
  prepareVenueInBackground: typeof prepareVenueInBackground;
  rerouteAround: typeof rerouteAround;
};

export const autoRoutes: AutoRoutes = { updateRoutes, prepareVenueInBackground, rerouteAround };
