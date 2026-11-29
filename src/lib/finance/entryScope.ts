import type { GigId, TourId } from "#lib/ids.js";

import type { EntryScopeInput } from "./finance.schema";
import type { EntryScope } from "./finance.types";

export const entryScopeKinds = ["gig", "tour", "band"] as const;

export type EntryScopeKind = (typeof entryScopeKinds)[number];

export type ScopeIds =
  | { gigId: GigId; tourId?: never }
  | { tourId: TourId; gigId?: never }
  | { gigId?: never; tourId?: never };

export function scopeIds(input: EntryScopeInput): ScopeIds {
  if (input.scope === "gig") {
    return { gigId: input.gigId };
  }
  return input.scope === "tour" ? { tourId: input.tourId } : {};
}

export function scopeFields(scope: EntryScope): {
  scope: EntryScopeKind;
  gigId: string;
  tourId: string;
} {
  return {
    scope: scope.kind,
    gigId: scope.kind === "gig" ? scope.gig.id : "",
    tourId: scope.kind === "tour" ? scope.tour.id : "",
  };
}
