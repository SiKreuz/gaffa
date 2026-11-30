import type { GigId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import type { TravelSettings } from "#lib/travel/travel.js";

import { plannedFigures } from "../gig";
import type { GigDetail } from "../gig.types";
import { lastDay } from "../status";
import { withDetail } from "./gig.service";
import { toGigDetail } from "./gigDetail.mapper";

function plannedColumns(gig: GigDetail, settings: TravelSettings, at: Date) {
  const { income, travel, support, rent, people } = plannedFigures(gig, settings);
  return {
    plannedIncome: income,
    plannedTravel: travel,
    plannedSupport: support,
    plannedRent: rent,
    plannedPeople: people,
    plannedAt: at,
  };
}

export async function freezeEstimates(db: Db, today: string): Promise<void> {
  const rows = await withDetail(db)
    .where((gig) => gig.plannedAt.isNull())
    .where((gig) => gig.status.eq("confirmed"))
    .where((gig) => gig.date.lt(today))
    .all();
  const played = rows.map((row) => toGigDetail(row)).filter((gig) => lastDay(gig.basics) < today);
  if (played.length === 0) {
    return;
  }
  const settings = await getSettings(db);
  const at = new Date();
  await transaction(db, (tx) =>
    Promise.all(
      played.map((gig) =>
        tx.orm.Gig.where({ id: gig.id, plannedAt: null }).update(plannedColumns(gig, settings, at)),
      ),
    ),
  );
}

export async function refreshEstimate(
  db: Db,
  id: GigId,
): Promise<"refreshed" | "notFound" | "notFrozen"> {
  const row = await withDetail(db).where({ id }).first();
  if (!row) {
    return "notFound";
  }
  if (row.plannedAt === null) {
    return "notFrozen";
  }
  const columns = plannedColumns(toGigDetail(row), await getSettings(db), new Date());
  const updated = await transaction(db, (tx) =>
    tx.orm.Gig.where({ id })
      .where((gig) => gig.plannedAt.isNotNull())
      .update(columns),
  );
  return updated === null ? "notFrozen" : "refreshed";
}
