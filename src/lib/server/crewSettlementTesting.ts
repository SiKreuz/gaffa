import { updateDeal } from "#lib/deal/server/deal.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { toDay } from "./clock";
import type { Db } from "./db";
import { buildDealInput, buildTechInput } from "./testing";

export const after = toDay("2026-12-01");
export const played = { date: "2026-11-14", status: "confirmed" } as const;

export async function mix(db: Db, gigId: GigId, engineerId: UserId) {
  await updateTech(db, gigId, buildTechInput({ soundEngineers: [engineerId] }));
}

export async function agreeOn(db: Db, gigId: GigId, fee: number) {
  await updateDeal(db, gigId, buildDealInput({ dealType: "fixedFee", fee }));
}

export const cut = (bandCutPercent: number, engineerMinimum = 0) => ({
  bandCutPercent,
  engineerMinimum,
  engineerBeforeCut: false,
});
