import { z } from "zod";

import { bandRoles } from "#lib/enums.js";
import type { BandRole, Role } from "#lib/enums.js";

const storedRolesSchema = z.array(z.enum(bandRoles));

function inOrder(roles: readonly BandRole[]): BandRole[] {
  return bandRoles.filter((role) => roles.includes(role));
}

export function effectiveRoles({ crew, roles }: { crew: boolean; roles: string }): Role[] {
  if (crew) {
    return ["crew"];
  }
  const stored: unknown = JSON.parse(roles);
  return ["viewer", ...inOrder(storedRolesSchema.parse(stored))];
}

export function storedRoles(roles: readonly BandRole[]): string {
  return JSON.stringify(inOrder(roles));
}

export function shownRoles(roles: readonly Role[]): Role[] {
  const special = roles.filter((role) => role !== "viewer");
  return special.length > 0 ? special : ["viewer"];
}

export type PickableRole = BandRole | "crew";

export function pickedRoles(
  before: readonly PickableRole[],
  ticked: readonly PickableRole[],
): PickableRole[] {
  if (!ticked.includes("crew")) {
    return [...ticked];
  }
  if (!before.includes("crew")) {
    return ["crew"];
  }
  return ticked.length > 1 ? ticked.filter((role) => role !== "crew") : ["crew"];
}
