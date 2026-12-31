import { setTimeout as sleep } from "node:timers/promises";

import { z } from "zod";

import type { RouteProblem } from "#lib/enums.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import type { GigId, VenueId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { fetchFailure } from "#lib/server/fetchFailure.js";
import { getHome, hasHomeAt, setHomeLocation } from "#lib/settings/server/settings.service.js";
import {
  getVenueLocation,
  setVenueHomeRoutes,
  setVenueLocation,
} from "#lib/venue/server/venue.service.js";
import type { VenueLocation } from "#lib/venue/server/venue.service.js";
import { locationQuery } from "#lib/venue/venue.js";

import { saveReturnRoute, saveRoute } from "./travel.service";

type Point = { lat: number; lon: number };
type Route = { distanceKm: number; durationMin: number };
type Fetch = (input: URL, init?: RequestInit) => Promise<Response>;
export type RoutingConfig = {
  geocoderUrl: string;
  routerUrl: string;
  fetch: Fetch;
  geocoderGapMs?: number;
};
export type RouteResult =
  | { ok: true; distanceKm: number; durationMin: number }
  | { ok: false; message: RouteProblem | "noVenue" };

const geocodeResponse = z.array(z.object({ lat: z.string(), lon: z.string() }));
const routeLeg = z.object({ distance: z.number(), duration: z.number() });
const routeResponse = z.object({ routes: z.array(routeLeg) });

const headers = { "User-Agent": "Gaffa/1.0 (self-hosted gig planner)", "Accept-Language": "de" };
const timeoutMs = 15_000;
export const unavailable = "routeServiceUnavailable";
const noRouteStatus = 400;

type Answer = { status: number; body: unknown };

type Query = { service: string; path: string; params: Record<string, string> };

async function ask(
  config: RoutingConfig,
  { service, path, params }: Query,
): Promise<Answer | undefined> {
  try {
    const url = new URL(service);
    url.pathname = url.pathname.replace(/\/+$/u, "") + path;
    url.search = new URLSearchParams(params).toString();
    const response = await config.fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
    return { status: response.status, body: response.ok ? await response.json() : undefined };
  } catch (error: unknown) {
    console.warn("Route service failed", URL.parse(service)?.host, fetchFailure(error));
    return undefined;
  }
}

let geocoderFreeAt = 0;

async function waitForGeocoder({ geocoderGapMs = 0 }: RoutingConfig): Promise<void> {
  const at = now().epochMilliseconds;
  const wait = geocoderFreeAt - at;
  geocoderFreeAt = Math.max(at, geocoderFreeAt) + geocoderGapMs;
  if (wait > 0) {
    await sleep(wait);
  }
}

async function geocode(
  config: RoutingConfig,
  query: string,
): Promise<Point | typeof unavailable | undefined> {
  await waitForGeocoder(config);
  const params = { q: query, format: "jsonv2", limit: "1" };
  const answer = await ask(config, { service: config.geocoderUrl, path: "/search", params });
  const body = geocodeResponse.safeParse(answer?.body);
  if (!body.success) {
    return unavailable;
  }
  const hit = body.data.at(0);
  return hit ? { lat: Number(hit.lat), lon: Number(hit.lon) } : undefined;
}

async function drivingRoute(
  config: RoutingConfig,
  from: Point,
  to: Point,
): Promise<Route | RouteProblem> {
  const path = `/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}`;
  const params = { overview: "false" };
  const answer = await ask(config, { service: config.routerUrl, path, params });
  if (answer?.status === noRouteStatus) {
    return "noRoute";
  }
  const body = routeResponse.safeParse(answer?.body);
  if (!body.success) {
    return unavailable;
  }
  const route = body.data.routes.at(0);
  if (!route) {
    return "noRoute";
  }
  return {
    distanceKm: Math.round(route.distance / 100) / 10,
    durationMin: Math.round(route.duration / 60),
  };
}

async function locateHome(db: Db, config: RoutingConfig): Promise<Point | RouteProblem> {
  const settings = await getHome(db);
  if (!settings.homeAddress) {
    return "noHome";
  }
  if (settings.homeLat !== null && settings.homeLon !== null) {
    return { lat: settings.homeLat, lon: settings.homeLon };
  }
  const home = await geocode(config, settings.homeAddress);
  if (typeof home === "string") {
    return home;
  }
  if (!home) {
    return "homeNotFound";
  }
  await setHomeLocation(db, home.lat, home.lon);
  return home;
}

async function locateVenue(
  db: Db,
  config: RoutingConfig,
  venue: VenueLocation,
): Promise<Point | RouteProblem> {
  if (venue.lat !== null && venue.lon !== null) {
    return { lat: venue.lat, lon: venue.lon };
  }
  const point = await geocode(config, locationQuery(venue));
  if (typeof point === "string") {
    return point;
  }
  if (!point) {
    return "venueAddressNotFound";
  }
  await setVenueLocation(db, venue.id, point.lat, point.lon);
  return point;
}

async function locateStop(db: Db, config: RoutingConfig, gigId: GigId) {
  const previous = await getGig(db, gigId);
  const venue = previous?.venue ? await getVenueLocation(db, previous.venue.id) : undefined;
  if (!venue) {
    return "previousGigNoVenue";
  }
  return locateVenue(db, config, venue);
}

async function routeFromStop(
  db: Db,
  config: RoutingConfig,
  { gigId, venue }: { gigId: GigId; venue: VenueLocation },
): Promise<Route | RouteProblem> {
  const origin = await locateStop(db, config, gigId);
  if (typeof origin === "string") {
    return origin;
  }
  const target = await locateVenue(db, config, venue);
  return typeof target === "string" ? target : drivingRoute(config, origin, target);
}

type Direction = "fromHome" | "toHome";

function storedRoute(venue: VenueLocation, direction: Direction): Route | undefined {
  const distanceKm = direction === "fromHome" ? venue.fromHomeKm : venue.toHomeKm;
  const durationMin = direction === "fromHome" ? venue.fromHomeMin : venue.toHomeMin;
  return distanceKm === null || durationMin === null ? undefined : { distanceKm, durationMin };
}

function storableRoute(direction: Direction, { distanceKm, durationMin }: Route) {
  return direction === "fromHome"
    ? { fromHomeKm: distanceKm, fromHomeMin: durationMin }
    : { toHomeKm: distanceKm, toHomeMin: durationMin };
}

async function storeHomeRoute(
  db: Db,
  { venue, home, direction }: { venue: Point & { id: VenueId }; home: Point; direction: Direction },
  route: Route,
): Promise<void> {
  await transaction(db, async (tx) => {
    if (await hasHomeAt(tx, home.lat, home.lon)) {
      await setVenueHomeRoutes(tx, venue, storableRoute(direction, route));
    }
  });
}

async function homeRoute(
  db: Db,
  config: RoutingConfig,
  { venueId, direction }: { venueId: VenueId; direction: Direction },
): Promise<Route | RouteProblem> {
  const venue = await getVenueLocation(db, venueId);
  if (!venue) {
    return "venueAddressNotFound";
  }
  const stored = storedRoute(venue, direction);
  if (stored) {
    return stored;
  }
  const home = await locateHome(db, config);
  if (typeof home === "string") {
    return home;
  }
  const target = await locateVenue(db, config, venue);
  if (typeof target === "string") {
    return target;
  }
  const route = await (direction === "fromHome"
    ? drivingRoute(config, home, target)
    : drivingRoute(config, target, home));
  if (typeof route !== "string") {
    await storeHomeRoute(db, { venue: { id: venueId, ...target }, home, direction }, route);
  }
  return route;
}

export async function prepareVenue(
  db: Db,
  config: RoutingConfig,
  venueId: VenueId,
): Promise<RouteProblem | undefined> {
  for (const direction of ["fromHome", "toHome"] as const) {
    // oxlint-disable-next-line no-await-in-loop -- the geocoder allows one request per second
    const route = await homeRoute(db, config, { venueId, direction });
    if (typeof route === "string") {
      return route;
    }
  }
  return undefined;
}

export async function routeToGig(
  db: Db,
  config: RoutingConfig,
  gigId: GigId,
): Promise<RouteResult> {
  const gig = await getGig(db, gigId);
  const venue = gig?.venue ? await getVenueLocation(db, gig.venue.id) : undefined;
  if (!gig || !venue) {
    return { ok: false, message: "noVenue" };
  }
  const routed = { id: gigId, venueId: venue.id };
  const from = gig.tourLeg?.from;
  const route = await (from
    ? routeFromStop(db, config, { gigId: from.id, venue })
    : homeRoute(db, config, { venueId: venue.id, direction: "fromHome" }));
  if (typeof route === "string") {
    return { ok: false, message: route };
  }
  await saveRoute(db, routed, route);

  if (gig.tourLeg?.returnsHome === true) {
    const back = await homeRoute(db, config, { venueId: venue.id, direction: "toHome" });
    if (typeof back === "string") {
      return { ok: false, message: back };
    }
    await saveReturnRoute(db, routed, back);
  }
  return { ok: true, ...route };
}
