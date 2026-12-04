import type { GigChoice } from "#lib/gig/gig.types.js";
import type { UserId } from "#lib/ids.js";
import { byName, compareText } from "#lib/sort.js";

import { applies, isDone, stepsOf } from "./checks";
import type { TodoEntry, TodoTour } from "./todo.types";

export type TodoSection = { gig: GigChoice | null; entries: TodoEntry[] };

type Owner =
  | { kind: "tour"; key: string; tour: TodoTour }
  | { kind: "gig"; key: string; gig: GigChoice }
  | { kind: "month"; key: string; month: string };

export type TodoGroup = Owner & {
  date: string;
  sections: TodoSection[];
  steps: { done: number; total: number };
  done: boolean;
};

function ownerOf(entry: TodoEntry): Owner {
  if (entry.tour !== null) {
    return { kind: "tour", key: `tour:${entry.tour.id}`, tour: entry.tour };
  }
  if (entry.scope.kind === "gig") {
    return { kind: "gig", key: `gig:${entry.scope.gig.id}`, gig: entry.scope.gig };
  }
  const month = entry.date.slice(0, 7);
  return { kind: "month", key: `month:${month}`, month };
}

const byDate = (a: TodoEntry, b: TodoEntry) =>
  compareText(a.date, b.date) || compareText(a.id, b.id);

const gigOf = (entry: TodoEntry) => (entry.scope.kind === "gig" ? entry.scope.gig : null);

function sectionOrder(a: TodoSection, b: TodoSection): number {
  if (a.gig === null || b.gig === null) {
    return Number(a.gig === null) - Number(b.gig === null);
  }
  return compareText(a.gig.date, b.gig.date) || compareText(a.gig.title, b.gig.title);
}

function sectionsOf(entries: readonly TodoEntry[]): TodoSection[] {
  const sections = new Map<string, TodoSection>();
  for (const entry of entries.toSorted(byDate)) {
    const gig = gigOf(entry);
    const key = gig?.id ?? "";
    const section = sections.get(key) ?? { gig, entries: [] };
    section.entries.push(entry);
    sections.set(key, section);
  }
  return [...sections.values()].toSorted(sectionOrder);
}

function dateOf(owner: Owner, entries: readonly TodoEntry[]): string {
  if (owner.kind === "gig") {
    return owner.gig.date;
  }
  if (owner.kind === "month") {
    return `${owner.month}-01`;
  }
  return owner.tour.start ?? entries.map((entry) => entry.date).toSorted(compareText)[0] ?? "";
}

function groupOf(owner: Owner, entries: readonly TodoEntry[]): TodoGroup {
  return {
    ...owner,
    date: dateOf(owner, entries),
    sections:
      owner.kind === "tour"
        ? sectionsOf(entries)
        : [{ gig: null, entries: entries.toSorted(byDate) }],
    steps: stepsOf(entries),
    done: entries.every((entry) => isDone(entry)),
  };
}

const groupOrder = (a: TodoGroup, b: TodoGroup) =>
  Number(a.done) - Number(b.done) || compareText(a.date, b.date) || compareText(a.key, b.key);

export function todoGroups(entries: readonly TodoEntry[]): TodoGroup[] {
  const owners = new Map<string, { owner: Owner; entries: TodoEntry[] }>();
  for (const entry of entries) {
    const owner = ownerOf(entry);
    const found = owners.get(owner.key) ?? { owner, entries: [] };
    found.entries.push(entry);
    owners.set(owner.key, found);
  }
  return [...owners.values()]
    .map((found) => groupOf(found.owner, found.entries))
    .toSorted(groupOrder);
}

const toCents = (euros: number) => Math.round(euros * 100);

const sumOf = (list: readonly TodoEntry[]) =>
  list.reduce((sum, entry) => sum + toCents(entry.amount), 0) / 100;

export function todoStats(entries: readonly TodoEntry[]) {
  const unsettled = entries.filter(
    (entry) => applies(entry, "settled") && entry.settledAt === null,
  );
  const expenses = unsettled.filter((entry) => entry.direction === "expense");
  return {
    unfiled: entries.filter((entry) => entry.filedAt === null).length,
    unbooked: entries.filter((entry) => entry.bookedAt === null).length,
    unsettled: unsettled.length,
    owed: sumOf(expenses.filter((entry) => entry.heldBy !== null)),
    toPay: sumOf(expenses.filter((entry) => entry.payLater)),
  };
}

type Person = NonNullable<TodoEntry["heldBy"]>;

export function todoPeople(entries: readonly TodoEntry[]): Person[] {
  const people = new Map(
    entries.flatMap((entry) => (entry.heldBy ? [[entry.heldBy.id, entry.heldBy]] : [])),
  );
  return [...people.values()].toSorted(byName);
}

export function forPerson(entries: readonly TodoEntry[], personId: UserId | null): TodoEntry[] {
  return personId === null
    ? [...entries]
    : entries.filter((entry) => entry.heldBy?.id === personId);
}

export function openCount(entries: readonly TodoEntry[]): number {
  return entries.filter((entry) => !isDone(entry)).length;
}
