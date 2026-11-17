import { z } from "zod";

import { getGig } from "#lib/gig/server/gig.service.js";
import type { Db } from "#lib/server/db.js";
import type { ErrorMessage } from "#lib/server/forms.js";
import { getHome, setHomeLocation } from "#lib/settings/server/settings.service.js";
import { getTour } from "#lib/tour/server/tour.service.js";
import { getVenueLocation, setVenueLocation } from "#lib/venue/server/venue.service.js";
import type { VenueLocation } from "#lib/venue/server/venue.service.js";
import { locationQuery } from "#lib/venue/venue.js";

import { saveReturnRoute, saveRoute } from "./travel.service";

type Point = { lat: number; lon: number };
type Route = { distanceKm: number; durationMin: number };
export type RoutingConfig = { geocoderUrl: string; routerUrl: string; fetch: typeof fetch };
export type RouteResult =
  | { ok: true; distanceKm: number; durationMin: number }
  | { ok: false; message: ErrorMessage };

const geocodeResponse = z.array(z.object({ lat: z.string(), lon: z.string() }));
const routeLeg = z.object({ distance: z.number(), duration: z.number() });
const routeResponse = z.object({ routes: z.array(routeLeg) });

const headers = { "User-Agent": "Gaffa/1.0 (self-hosted gig planner)", "Accept-Language": "de" };
const timeoutMs = 15_000;
const unavailable = "routeServiceUnavailable";
const noRouteStatus = 400;

type Answer = { status: number; body: unknown };

async function ask(config: RoutingConfig, url: URL): Promise<Answer | undefined> {
  try {
    const response = await config.fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
    return { status: response.status, body: response.ok ? await response.json() : undefined };
  } catch (error: unknown) {
    console.warn("Route service failed", error);
    return undefined;
  }
}

async function geocode(
  config: RoutingConfig,
  query: string,
): Promise<Point | typeof unavailable | undefined> {
  const url = new URL("/search", config.geocoderUrl);
  url.search = new URLSearchParams({ q: query, format: "jsonv2", limit: "1" }).toString();
  const body = geocodeResponse.safeParse((await ask(config, url))?.body);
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
): Promise<Route | ErrorMessage> {
  const path = `/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}`;
  const url = new URL(path, config.routerUrl);
  url.searchParams.set("overview", "false");
  const answer = await ask(config, url);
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

async function locateHome(db: Db, config: RoutingConfig): Promise<Point | ErrorMessage> {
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
): Promise<Point | ErrorMessage> {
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

async function locateOrigin(db: Db, config: RoutingConfig, fromGigId: string | undefined) {
  if (fromGigId === undefined) {
    return locateHome(db, config);
  }
  const previous = await getGig(db, fromGigId);
  const venue = previous?.venue ? await getVenueLocation(db, previous.venue.id) : undefined;
  if (!venue) {
    return "previousGigNoVenue";
  }
  return locateVenue(db, config, venue);
}

type RouteFailure = Extract<RouteResult, { ok: false }>;

async function routeHome(
  db: Db,
  config: RoutingConfig,
  gigId: string,
  from: Point,
): Promise<RouteFailure | undefined> {
  const home = await locateHome(db, config);
  if (typeof home === "string") {
    return { ok: false, message: home };
  }
  const back = await drivingRoute(config, from, home);
  if (typeof back === "string") {
    return { ok: false, message: back };
  }
  await saveReturnRoute(db, gigId, back);
  return undefined;
}

export async function routeToGig(
  db: Db,
  config: RoutingConfig,
  gigId: string,
): Promise<RouteResult> {
  const gig = await getGig(db, gigId);
  const venue = gig?.venue ? await getVenueLocation(db, gig.venue.id) : undefined;
  if (!gig || !venue) {
    return { ok: false, message: "noVenue" };
  }
  const leg = gig.tourLeg;

  const origin = await locateOrigin(db, config, leg?.from?.id);
  if (typeof origin === "string") {
    return { ok: false, message: origin };
  }
  const target = await locateVenue(db, config, venue);
  if (typeof target === "string") {
    return { ok: false, message: target };
  }

  const route = await drivingRoute(config, origin, target);
  if (typeof route === "string") {
    return { ok: false, message: route };
  }
  await saveRoute(db, gigId, route);

  if (leg?.returnsHome === true) {
    const failure = await routeHome(db, config, gigId, target);
    if (failure) {
      return failure;
    }
  }
  return { ok: true, ...route };
}

export async function routeTour(
  db: Db,
  config: RoutingConfig,
  tourId: string,
): Promise<{ ok: true } | { ok: false; message: ErrorMessage; stop: string } | undefined> {
  const tour = await getTour(db, tourId);
  if (!tour) {
    return;
  }
  for (const stop of tour.stops) {
    // oxlint-disable-next-line no-await-in-loop -- each stop starts at the previous one; geocoder allows 1 req/s
    const result = await routeToGig(db, config, stop.id);
    if (!result.ok) {
      return { ok: false, message: result.message, stop: stop.title };
    }
  }
  return { ok: true };
}
