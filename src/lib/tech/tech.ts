import { byName } from "#lib/sort.js";
import type { Member } from "#lib/user/user.types.js";

import type { BacklineItemInput } from "./tech.schema";

export const defaultBackline: BacklineItemInput[] = ["Drumset", "PA"].map((name) => ({
  name,
  provider: "unclear",
  note: "",
}));

export function withSoundEngineers(
  people: readonly Member[],
  engineers: readonly Member[],
): Member[] {
  const missing = engineers.filter((engineer) => !people.some(({ id }) => id === engineer.id));
  return missing.length === 0 ? [...people] : [...people, ...missing].toSorted(byName);
}
