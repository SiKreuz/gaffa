import { and, or } from "@prisma/orm-sqlite/orm-client";

import type { RouteProblem } from "#lib/enums.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { gigIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";

import { needsRoute, routedStatuses } from "../travel";
import { routeToGig, unavailable } from "./routing.service";
import type { RoutingConfig } from "./routing.service";
import { saveRouteError } from "./travel.service";

export type RouteScope = { today: Temporal.PlainDate; gigIds?: readonly GigId[] };

async function refreshRoute(
  db: Db,
  config: RoutingConfig,
  gigId: GigId,
): Promise<RouteProblem | undefined> {
  const gig = await getGig(db, gigId);
  if (!gig?.venue) {
    return undefined;
  }
  const { distanceKm, returnKm } = gig.travel;
  const returnsHome = gig.tourLeg?.returnsHome === true;
  if (!needsRoute({ hasVenue: true, distanceKm, returnKm, returnsHome })) {
    return undefined;
  }
  const result = await routeToGig(db, config, gigId);
  if (result.ok || result.message === "noVenue") {
    return undefined;
  }
  await saveRouteError(db, { id: gigId, venueId: gig.venue.id }, result.message);
  return result.message;
}

async function routeCandidates(db: Db, { today, gigIds = [] }: RouteScope): Promise<GigId[]> {
  const rows = await db.orm.Gig.where((gig) =>
    and(
      gigIds.length > 0 ? or(gig.date.gte(today), gig.id.in([...gigIds])) : gig.date.gte(today),
      gig.status.in([...routedStatuses]),
      gig.venueId.isNotNull(),
      or(gig.distanceKm.isNull(), gig.returnKm.isNull()),
      or(gig.routeError.isNull(), gig.routeError.eq(unavailable)),
    ),
  )
    .select("id")
    .orderBy((gig) => gig.date.asc())
    .all();
  return rows.map((row) => gigIdSchema.parse(row.id));
}

export async function refreshRoutes(
  db: Db,
  config: RoutingConfig,
  scope: RouteScope,
): Promise<void> {
  for (const id of await routeCandidates(db, scope)) {
    // oxlint-disable-next-line no-await-in-loop -- the geocoder allows one request per second
    if ((await refreshRoute(db, config, id)) === unavailable) {
      return;
    }
  }
}
