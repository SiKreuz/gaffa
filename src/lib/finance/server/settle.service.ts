import { formerPlayers } from "#lib/gig/server/rsvp.service.js";
import { gigIdSchema, shareIdSchema, tourIdSchema, userIdSchema } from "#lib/ids.js";
import type { GigId, TourId, UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { memberIds, userNames } from "#lib/user/server/user.service.js";

import type { ScopeIds } from "../entryScope";
import { entryTotals } from "../finance";
import type { SettleInput } from "../finance.schema";
import type { EntryScope, Settlement } from "../finance.types";
import { shareUnits, split } from "../split";
import type { PlayedGig, SplitRule } from "../split";
import { toSettlement } from "./settlement.mapper";

export type SettleScope = { gigId: GigId; tourId?: never } | { tourId: TourId; gigId?: never };

export type SettleOutcome = "settled" | "notFound" | "settledWithTour" | "booksLocked" | "invalid";

export type ReopenOutcome = "reopened" | "notFound" | "sharePaid" | "shareInvoiced";

type Stop = {
  id: GigId;
  engineerId: UserId | null;
  engineerShare: number | null;
  played: boolean;
};

type Books = { settledAt: Temporal.Instant | null; onTour: boolean; stops: Stop[] };

type StopRow = {
  id: string;
  soundEngineerId: string | null;
  houseEngineer: boolean;
  engineerShare: number | null;
};

const stopOf = (row: StopRow, played = true): Stop => ({
  id: gigIdSchema.parse(row.id),
  engineerId: row.houseEngineer ? null : userIdSchema.nullable().parse(row.soundEngineerId),
  engineerShare: row.houseEngineer ? null : row.engineerShare,
  played,
});

const ownerOf = (scope: SettleScope) =>
  scope.gigId === undefined ? { tourId: scope.tourId } : { gigId: scope.gigId };

async function booksOf(tx: Tx, scope: SettleScope): Promise<Books | undefined> {
  if (scope.gigId !== undefined) {
    const gig = await tx.orm.Gig.where({ id: scope.gigId })
      .select("id", "tourId", "settledAt", "soundEngineerId", "houseEngineer", "engineerShare")
      .first();
    return gig === null
      ? undefined
      : { settledAt: gig.settledAt, onTour: gig.tourId !== null, stops: [stopOf(gig)] };
  }
  const tour = await tx.orm.Tour.where({ id: scope.tourId }).select("settledAt").first();
  if (tour === null) {
    return undefined;
  }
  const gigs = await tx.orm.Gig.where({ tourId: scope.tourId })
    .select("id", "soundEngineerId", "houseEngineer", "engineerShare", "status")
    .all();
  return {
    settledAt: tour.settledAt,
    onTour: false,
    stops: gigs.map((gig) => stopOf(gig, gig.status === "confirmed")),
  };
}

async function profitOf(tx: Tx, scope: SettleScope, stops: readonly Stop[]): Promise<number> {
  const gigIds = stops.map((stop) => stop.id);
  const onGigs = await tx.orm.LedgerEntry.where((entry) => entry.gigId.in(gigIds))
    .select("direction", "category", "amount")
    .all();
  const own =
    scope.tourId === undefined
      ? []
      : await tx.orm.LedgerEntry.where({ tourId: scope.tourId })
          .select("direction", "category", "amount")
          .all();
  return entryTotals([...onGigs, ...own]).result;
}

async function playedGigs(
  tx: Tx,
  stops: readonly Stop[],
  played: SettleInput["played"],
): Promise<PlayedGig[] | undefined> {
  const [members, former] = await Promise.all([
    memberIds(
      tx,
      played.flatMap((gig) => gig.userIds),
    ),
    formerPlayers(
      tx,
      stops.map((stop) => stop.id),
    ),
  ]);
  const byId = new Map(stops.map((stop) => [stop.id, stop]));
  const playedThere = (gigId: GigId, id: UserId) =>
    members.has(id) ||
    id === byId.get(gigId)?.engineerId ||
    (former.get(gigId) ?? []).some((person) => person.id === id);
  const valid =
    new Set(played.map((gig) => gig.gigId)).size === played.length &&
    played.every(({ gigId, userIds }) => {
      const stop = byId.get(gigId);
      return (
        stop !== undefined &&
        (stop.played || userIds.length === 0) &&
        userIds.every((id) => playedThere(gigId, id))
      );
    });
  return valid
    ? played.map(({ gigId, userIds }) => ({
        id: gigId,
        engineerId: byId.get(gigId)?.engineerId ?? null,
        engineerShare: byId.get(gigId)?.engineerShare ?? null,
        played: userIds,
      }))
    : undefined;
}

function refusalOf(books: Books): SettleOutcome | null {
  if (books.onTour) {
    return "settledWithTour";
  }
  return books.settledAt === null ? null : "booksLocked";
}

type Stamp = {
  settledAt: Temporal.Instant | null;
  settledById: UserId | null;
  bandCut: number | null;
};

async function stamp(tx: Tx, scope: SettleScope, columns: Stamp) {
  await (scope.gigId === undefined
    ? tx.orm.Tour.where({ id: scope.tourId }).updateFirst(columns)
    : tx.orm.Gig.where({ id: scope.gigId }).updateFirst(columns));
}

type Settling = {
  by: UserId;
  played: SettleInput["played"];
  keep?: boolean;
  engineerFirst?: boolean;
};

async function writeSplit(
  tx: Tx,
  scope: SettleScope,
  profit: number,
  people: Settling & { gigs: PlayedGig[]; rule: SplitRule },
) {
  const result = split(profit, shareUnits(people.gigs), people.rule, people.keep);
  await tx.orm.Share.createAndCount(
    result.shares.map((share) => ({
      id: newId(shareIdSchema),
      ...ownerOf(scope),
      userId: share.id,
      amount: share.amount,
    })),
  );
  await stamp(tx, scope, { settledAt: now(), settledById: people.by, bandCut: result.cut });
}

export async function settle(
  db: Db,
  scope: SettleScope,
  settling: Settling,
): Promise<SettleOutcome> {
  const { bandCutPercent, engineerMinimum, engineerBeforeCut } = await getSettings(db);
  const rule = {
    cutPercent: bandCutPercent,
    minimum: engineerMinimum,
    engineerFirst: settling.engineerFirst ?? engineerBeforeCut,
  };
  return transaction(db, async (tx) => {
    const books = await booksOf(tx, scope);
    if (books === undefined) {
      return "notFound";
    }
    const refusal = refusalOf(books);
    if (refusal !== null) {
      return refusal;
    }
    const gigs = await playedGigs(tx, books.stops, settling.played);
    if (gigs === undefined) {
      return "invalid";
    }
    const profit = await profitOf(tx, scope, books.stops);
    await writeSplit(tx, scope, profit, { ...settling, gigs, rule });
    return "settled";
  });
}

export function reopen(db: Db, scope: SettleScope): Promise<ReopenOutcome> {
  return transaction(db, async (tx) => {
    if ((await booksOf(tx, scope)) === undefined) {
      return "notFound";
    }
    const shares = await tx.orm.Share.where(ownerOf(scope)).select("paidAt", "invoiceId").all();
    if (shares.some((share) => share.invoiceId !== null)) {
      return "shareInvoiced";
    }
    if (shares.some((share) => share.paidAt !== null)) {
      return "sharePaid";
    }
    await tx.orm.Share.where(ownerOf(scope)).deleteAll();
    await stamp(tx, scope, { settledAt: null, settledById: null, bandCut: null });
    return "reopened";
  });
}

function stampOf(db: Reader, scope: SettleScope) {
  return scope.gigId === undefined
    ? db.orm.Tour.where({ id: scope.tourId }).select("settledAt", "settledById", "bandCut").first()
    : db.orm.Gig.where({ id: scope.gigId }).select("settledAt", "settledById", "bandCut").first();
}

export async function getSettlement(db: Reader, scope: SettleScope): Promise<Settlement | null> {
  const row = await stampOf(db, scope);
  if (row === null) {
    return null;
  }
  const { settledAt } = row;
  if (settledAt === null) {
    return null;
  }
  const shares = await db.orm.Share.where(ownerOf(scope))
    .orderBy((share) => share.id.asc())
    .select("id", "userId", "amount", "paidAt", "invoiceId")
    .all();
  const ids = [...shares.map((share) => share.userId), row.settledById ?? []].flat();
  const names = await userNames(
    db,
    ids.map((id) => userIdSchema.parse(id)),
  );
  return toSettlement({ ...row, settledAt }, shares, names);
}

export async function isSettled(db: Reader, scope: SettleScope): Promise<boolean> {
  return ((await stampOf(db, scope))?.settledAt ?? null) !== null;
}

export async function booksLocked(db: Reader, scope: ScopeIds): Promise<boolean> {
  if (scope.tourId !== undefined) {
    return isSettled(db, { tourId: scope.tourId });
  }
  if (scope.gigId === undefined) {
    return false;
  }
  const gig = await db.orm.Gig.where({ id: scope.gigId }).select("settledAt", "tourId").first();
  if (gig === null) {
    return false;
  }
  if (gig.settledAt !== null) {
    return true;
  }
  return gig.tourId !== null && isSettled(db, { tourId: tourIdSchema.parse(gig.tourId) });
}

export async function lockedScopes(
  db: Reader,
  scopes: readonly EntryScope[],
): Promise<(scope: EntryScope) => boolean> {
  const gigIds = scopes.flatMap((scope) => (scope.kind === "gig" ? [scope.gig.id] : []));
  const tourIds = scopes.flatMap((scope) => (scope.kind === "tour" ? [scope.tour.id] : []));
  const [gigs, tours] = await Promise.all([
    db.orm.Gig.where((gig) => gig.id.in(gigIds))
      .select("id", "settledAt")
      .include("tour", (tour) => tour.select("settledAt"))
      .all(),
    db.orm.Tour.where((tour) => tour.id.in(tourIds))
      .where((tour) => tour.settledAt.isNotNull())
      .select("id")
      .all(),
  ]);
  const locked = new Set(
    [
      ...gigs.filter((gig) => (gig.settledAt ?? gig.tour?.settledAt ?? null) !== null),
      ...tours,
    ].map(({ id }) => id),
  );
  return (scope) =>
    (scope.kind === "gig" && locked.has(scope.gig.id)) ||
    (scope.kind === "tour" && locked.has(scope.tour.id));
}
