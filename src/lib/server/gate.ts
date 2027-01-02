import type { CrewOfGig, CrewView } from "#lib/gig/crewOffer.types.js";
import {
  answersAsCrew,
  can,
  gigIdOf,
  isGigPath,
  isPublicPath,
  readsGigPage,
  requiredAction,
  routedPath,
} from "#lib/user/permissions.js";
import type { AuthUser } from "#lib/user/user.types.js";

import { isCrossSiteForm } from "./csrf";

type RequestFacts = { request: Request; url: URL };

export type Entry = "badRequest" | "crossSite" | "open";

export type Admission = "badRequest" | "login" | "forbidden" | "notFound" | "pass";

export function entry({ request, url }: RequestFacts): Entry {
  const path = routedPath(url.pathname);
  if (path === undefined) {
    return "badRequest";
  }
  return isCrossSiteForm(request, path, url.origin) ? "crossSite" : "open";
}

type CrewGig = CrewOfGig & { opensOffer: boolean };

type ViewOf = (own: CrewOfGig) => Promise<CrewView | undefined>;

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
  if (gigId === undefined) {
    return "notFound";
  }
  if (answersAsCrew(request.method, path, url.search)) {
    return "pass";
  }
  return { gigId, userId: user.id, opensOffer: readsGigPage(request.method, path) };
}

export async function admission(
  facts: RequestFacts,
  user: AuthUser | undefined,
  viewOf: ViewOf,
): Promise<Admission> {
  const decision = decide(facts, user);
  if (typeof decision === "string") {
    return decision;
  }
  const { opensOffer, ...own } = decision;
  const view = await viewOf(own);
  return view === "full" || (view === "offer" && opensOffer) ? "pass" : "notFound";
}
