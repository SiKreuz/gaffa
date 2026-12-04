import { and, or } from "@prisma/orm-sqlite/orm-client";

import { toursOfGigs } from "#lib/gig/server/gigChoice.service.js";
import { yearStart } from "#lib/server/clock.js";
import type { Reader } from "#lib/server/db.js";
import { listTours } from "#lib/tour/server/tour.service.js";

import type { EntryScope } from "../finance.types";
import { todoEntrySchema } from "../todo.types";
import type { TodoEntry, TodoTour } from "../todo.types";
import { scopeOf, toScopedEntry } from "./ledger.mapper";
import type { EntryRow } from "./ledger.mapper";
import { namesOf, scopesFor } from "./ledgerList.service";

export type TodoQuery = { done: false } | { done: true; year: number };

function todoRows(db: Reader, query: TodoQuery) {
  return db.orm.LedgerEntry.where((entry) => {
    const open = or(
      entry.filedAt.isNull(),
      entry.bookedAt.isNull(),
      and(
        entry.settledAt.isNull(),
        or(entry.heldById.isNotNull(), entry.direction.eq("income"), entry.payLater.eq(true)),
      ),
    );
    if (!query.done) {
      return open;
    }
    const { year } = query;
    const [start, end] = [yearStart(year), yearStart(year + 1)];
    const ofYear = or(
      and(
        entry.date.gte(Temporal.PlainDate.from({ year, month: 1, day: 1 })),
        entry.date.lte(Temporal.PlainDate.from({ year, month: 12, day: 31 })),
      ),
      and(entry.filedAt.gte(start), entry.filedAt.lt(end)),
      and(entry.bookedAt.gte(start), entry.bookedAt.lt(end)),
      and(entry.settledAt.gte(start), entry.settledAt.lt(end)),
    );
    return or(open, ofYear);
  }).all();
}

async function toursOf(db: Reader, scopes: readonly EntryScope[]) {
  const gigIds = scopes.flatMap((scope) => (scope.kind === "gig" ? [scope.gig.id] : []));
  const [gigTours, tours] = await Promise.all([toursOfGigs(db, gigIds), listTours(db)]);
  const byId = new Map(tours.map(({ gigCount: _gigCount, ...tour }) => [tour.id, tour]));
  return (scope: EntryScope): TodoTour | null => {
    if (scope.kind === "tour") {
      return byId.get(scope.tour.id) ?? null;
    }
    const tourId = scope.kind === "gig" ? gigTours.get(scope.gig.id) : undefined;
    return tourId === undefined ? null : (byId.get(tourId) ?? null);
  };
}

export async function todoEntries(db: Reader, rows: readonly EntryRow[]): Promise<TodoEntry[]> {
  const [names, scopes] = await Promise.all([namesOf(db, rows), scopesFor(db, rows)]);
  const scoped = new Map(
    rows.flatMap((row) => {
      const scope = scopeOf(row, scopes);
      return scope ? [[row.id, scope]] : [];
    }),
  );
  const tourOf = await toursOf(db, [...scoped.values()]);
  return rows.flatMap((row) => {
    const scope = scoped.get(row.id);
    return scope
      ? [todoEntrySchema.parse({ ...toScopedEntry(row, names, scope), tour: tourOf(scope) })]
      : [];
  });
}

export async function listTodo(db: Reader, query: TodoQuery): Promise<TodoEntry[]> {
  return todoEntries(db, await todoRows(db, query));
}
