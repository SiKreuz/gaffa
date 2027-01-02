import { dealSpecified } from "#lib/deal/deal.js";
import type { GigDeal } from "#lib/deal/deal.types.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import type { UserId } from "#lib/ids.js";
import { answerOf } from "#lib/rsvp/roster.js";
import type { Settings } from "#lib/settings/settings.types.js";

import { expectedFor, plannedResultCents } from "./finance";
import { engineersOf, ruleOf, splitPreview } from "./split";

type Forecast = {
  engineerId: UserId;
  members: readonly { id: UserId }[];
  settings: Settings;
};

function incomeKnown(deal: GigDeal): boolean {
  return dealSpecified(deal) && (deal.dealType !== "donation" || deal.fee !== null);
}

export function agreedShare(
  { engineerShares }: Pick<GigDetail, "engineerShares">,
  engineerId: UserId,
): number | null {
  return engineerShares.find(({ userId }) => userId === engineerId)?.amount ?? null;
}

export function expectedPay(
  gig: GigDetail,
  { engineerId, members, settings }: Forecast,
): number | null {
  const profit = incomeKnown(gig.deal) ? plannedResultCents(expectedFor(gig, settings)) : null;
  if (profit === null) {
    return null;
  }
  const likely = members.map(({ id }) => id).filter((id) => answerOf(gig.rsvps, id) !== "no");
  const picked = engineersOf(gig);
  const engineers = picked.some(({ id }) => id === engineerId)
    ? picked
    : [{ id: engineerId, share: null }];
  const forecast = {
    id: gig.id,
    engineers,
    played: [...likely, ...engineers.map(({ id }) => id)],
  };
  const { lines } = splitPreview(profit / 100, [forecast], ruleOf(settings));
  return lines.find((line) => line.id === engineerId)?.amount ?? null;
}
