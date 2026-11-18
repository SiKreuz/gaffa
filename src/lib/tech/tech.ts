import { byName } from "#lib/sort.js";
import type { Member } from "#lib/user/user.types.js";

import type { BacklineItemInput } from "./tech.schema";

export const defaultBackline: BacklineItemInput[] = ["Drumset", "PA"].map((name) => ({
  name,
  provider: "unclear",
  note: "",
}));

export function crewWith(crew: readonly Member[], assigned: Member | null): Member[] {
  if (assigned === null || crew.some((member) => member.id === assigned.id)) {
    return [...crew];
  }
  return [...crew, assigned].toSorted(byName);
}
