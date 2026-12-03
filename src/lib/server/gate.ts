import type { GigId, UserId } from "#lib/ids.js";
import {
  can,
  gigIdOf,
  isGigPath,
  isPublicPath,
  requiredAction,
  routedPath,
} from "#lib/user/permissions.js";
import type { AuthUser } from "#lib/user/user.types.js";

import { isCrossSiteForm } from "./csrf";

type RequestFacts = { request: Request; url: URL };

type Mixes = (gigId: GigId, userId: UserId) => Promise<boolean>;

export type Entry = "badRequest" | "crossSite" | "open";

export type Admission = "badRequest" | "login" | "forbidden" | "notFound" | "pass";

export function entry({ request, url }: RequestFacts): Entry {
  const path = routedPath(url.pathname);
  if (path === undefined) {
    return "badRequest";
  }
  return isCrossSiteForm(request, path, url.origin) ? "crossSite" : "open";
}

type CrewGig = { gigId: GigId; userId: UserId };

function decide({ request, url }: RequestFacts, user: AuthUser | undefined): Admission | CrewGig {
  const path = routedPath(url.pathname);
  if (path === undefined) {
    return "badRequest";
  }
  if (user === undefined && !isPublicPath(path)) {
    return "login";
  }
  const action = requiredAction(request.method, path, url.search);
  if (action && !can(user?.roles, action)) {
    return "forbidden";
  }
  if (user === undefined || !isGigPath(path) || can(user.roles, "band")) {
    return "pass";
  }
  const gigId = gigIdOf(path);
  return gigId === undefined ? "notFound" : { gigId, userId: user.id };
}

export async function admission(
  facts: RequestFacts,
  user: AuthUser | undefined,
  mixes: Mixes,
): Promise<Admission> {
  const decision = decide(facts, user);
  if (typeof decision === "string") {
    return decision;
  }
  return (await mixes(decision.gigId, decision.userId)) ? "pass" : "notFound";
}
