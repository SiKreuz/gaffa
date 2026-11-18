import { byName } from "#lib/sort.js";
import type { Member } from "#lib/user/user.types.js";

import type { BacklineItemInput } from "./tech.schema";

export const defaultBackline: BacklineItemInput[] = ["Drumset", "PA"].map((name) => ({
  name,
  provider: "unclear",
  note: "",
}));

export function withSoundEngineer(people: readonly Member[], engineer: Member | null): Member[] {
  if (engineer === null || people.some((member) => member.id === engineer.id)) {
    return [...people];
  }
  return [...people, engineer].toSorted(byName);
}
