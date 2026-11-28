import { setTimeout as sleep } from "node:timers/promises";

import { isActionFailure } from "@sveltejs/kit";

import { todayIso } from "#lib/format.js";
import { clearRoutesAround } from "#lib/gig/server/gigTour.service.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";

import { refreshRoutes } from "./routeRefresh.service";
import { prepareVenue } from "./routing.service";

const patienceMs = 4000;
const geocoderGapMs = 1000;

let queue: Promise<void> = Promise.resolve();

function routing() {
  return { ...config, fetch, geocoderGapMs };
}

async function sweepAfter(previous: Promise<void>, gigIds: readonly string[]): Promise<void> {
  await previous;
  try {
    await refreshRoutes(getDb(), routing(), { today: todayIso(), gigIds });
  } catch (error: unknown) {
    console.error("Route refresh failed", error);
  }
}

async function prepareAfter(previous: Promise<void>, venueId: string): Promise<void> {
  await previous;
  try {
    await prepareVenue(getDb(), routing(), venueId);
  } catch (error: unknown) {
    console.error("Venue preparation failed", error);
  }
}

export async function updateRoutes(gigIds: readonly string[] = []): Promise<void> {
  queue = sweepAfter(queue, gigIds);
  await Promise.race([queue, sleep(patienceMs)]);
}

export function prepareVenueInBackground(venueId: string): void {
  queue = prepareAfter(queue, venueId);
}

export function withRoutes<Call extends { params: { id: string } }, Result>(
  action: (call: Call) => Promise<Result>,
) {
  return async (call: Call): Promise<Result> => {
    const result = await action(call);
    if (!isActionFailure(result)) {
      await updateRoutes([call.params.id]);
    }
    return result;
  };
}

export async function rerouteAround(place: string | null): Promise<void> {
  await clearRoutesAround(getDb(), place, todayIso());
  await updateRoutes();
}
