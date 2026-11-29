import type { UserId } from "#lib/ids.js";
import { byName } from "#lib/sort.js";

import { entryState } from "./entryAccess";
import type { EntryScopeKind } from "./entryScope";
import type { ScopedEntry } from "./finance.types";

export type EntryFilter = {
  scope: EntryScopeKind | "all";
  state: "all" | "open" | "settled";
  person: UserId | "all";
};

export const noFilter: EntryFilter = { scope: "all", state: "all", person: "all" };

function hasState(entry: ScopedEntry, state: EntryFilter["state"]): boolean {
  const current = entryState(entry);
  if (state === "all") {
    return true;
  }
  return state === "open" ? current === "open" : current !== null && current !== "open";
}

export function filterEntries(entries: readonly ScopedEntry[], filter: EntryFilter): ScopedEntry[] {
  return entries.filter(
    (entry) =>
      (filter.scope === "all" || entry.scope.kind === filter.scope) &&
      hasState(entry, filter.state) &&
      (filter.person === "all" || entry.heldBy?.id === filter.person),
  );
}

type Person = NonNullable<ScopedEntry["heldBy"]>;

export function peopleIn(entries: readonly ScopedEntry[]): Person[] {
  const people = new Map<UserId, Person>();
  for (const { heldBy } of entries) {
    if (heldBy !== null) {
      people.set(heldBy.id, heldBy);
    }
  }
  return [...people.values()].toSorted(byName);
}
