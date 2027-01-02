import { booksLocked } from "#lib/finance/server/settle.service.js";
import { gigIdSchema } from "#lib/ids.js";
import type { GigId, TourId } from "#lib/ids.js";
import { dayText, now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import type { TravelSettings } from "#lib/travel/travel.js";

import { plannedFigures } from "../gig";
import type { PlannedFigures } from "../gig";
import type { GigDetail } from "../gig.types";
import { lastDay } from "../status";
import { withDetail } from "./gig.service";
import { toGigDetail } from "./gigDetail.mapper";

function plannedFieldsOf({ income, travel, support, rent, people }: PlannedFigures) {
  return {
    plannedIncome: income,
    plannedTravel: travel,
    plannedSupport: support,
    plannedRent: rent,
    plannedPeople: people,
  };
}

function plannedColumns(gig: GigDetail, settings: TravelSettings, at: Temporal.Instant) {
  return { ...plannedFieldsOf(plannedFigures(gig, settings)), plannedAt: at };
}

export async function freezeEstimates(db: Db, today: Temporal.PlainDate): Promise<void> {
  const rows = await withDetail(db)
    .where((gig) => gig.plannedAt.isNull())
    .where((gig) => gig.status.eq("confirmed"))
    .where((gig) => gig.date.lt(today))
    .all();
  const played = rows
    .map((row) => toGigDetail(row))
    .filter((gig) => lastDay(gig.basics) < dayText(today));
  if (played.length === 0) {
    return;
  }
  const settings = await getSettings(db);
  const at = now();
  await transaction(db, (tx) =>
    Promise.all(
      played.map((gig) =>
        tx.orm.Gig.where({ id: gig.id, plannedAt: null }).updateFirst(
          plannedColumns(gig, settings, at),
        ),
      ),
    ),
  );
}

async function plansOf(db: Db, ids: readonly GigId[], settings: TravelSettings) {
  const rows = await withDetail(db)
    .where((gig) => gig.id.in([...ids]))
    .all();
  return new Map(rows.map((row) => [row.id, plannedFigures(toGigDetail(row), settings)]));
}

function movedFields(before: PlannedFigures, after: PlannedFigures) {
  const was = plannedFieldsOf(before);
  const is = plannedFieldsOf(after);
  const travelMoved = is.plannedTravel !== null && is.plannedTravel !== was.plannedTravel;
  return {
    ...(is.plannedIncome === was.plannedIncome ? {} : { plannedIncome: is.plannedIncome }),
    ...(travelMoved ? { plannedTravel: is.plannedTravel } : {}),
    ...(is.plannedSupport === was.plannedSupport ? {} : { plannedSupport: is.plannedSupport }),
    ...(is.plannedRent === was.plannedRent ? {} : { plannedRent: is.plannedRent }),
    ...(is.plannedPeople === was.plannedPeople ? {} : { plannedPeople: is.plannedPeople }),
  };
}

async function stampMoved(
  db: Db,
  befores: Map<string, PlannedFigures>,
  afters: Map<string, PlannedFigures>,
) {
  const stamps = [...afters].flatMap(([id, after]) => {
    const before = befores.get(id);
    const moved = before === undefined ? {} : movedFields(before, after);
    return Object.keys(moved).length === 0 ? [] : [{ id: gigIdSchema.parse(id), moved }];
  });
  if (stamps.length === 0) {
    return;
  }
  const plannedAt = now();
  await transaction(db, (tx) =>
    Promise.all(
      stamps.map(async ({ id, moved }) => {
        if (!(await booksLocked(tx, { gigId: id }))) {
          await tx.orm.Gig.where({ id })
            .where((gig) => gig.plannedAt.isNotNull())
            .updateFirst({ ...moved, plannedAt });
        }
      }),
    ),
  );
}

async function keepingEstimatesCurrent<T>(
  db: Db,
  ids: readonly GigId[],
  change: () => Promise<T>,
): Promise<T> {
  const settings = await getSettings(db);
  const befores = await plansOf(db, ids, settings);
  const result = await change();
  await stampMoved(db, befores, await plansOf(db, ids, settings));
  return result;
}

export function keepingEstimateCurrent<T>(db: Db, id: GigId, change: () => Promise<T>): Promise<T> {
  return keepingEstimatesCurrent(db, [id], change);
}

export async function keepingTourEstimatesCurrent<T>(
  db: Db,
  tourId: TourId,
  change: (gigIds: readonly GigId[]) => Promise<T>,
): Promise<T> {
  const gigs = await db.orm.Gig.where({ tourId }).select("id").all();
  const gigIds = gigs.map((gig) => gigIdSchema.parse(gig.id));
  return keepingEstimatesCurrent(db, gigIds, () => change(gigIds));
}
