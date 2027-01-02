import type { UserId } from "#lib/ids.js";

import type { CrewSplit } from "./crewSettlement.types";
import type { Settlement, Share } from "./finance.types";
import { engineerPlayed, settledShortfall, shareUnits, splitPreview } from "./split";
import type { PlayedGig, PreviewLine, SplitRule } from "./split";

type Pool = { profit: number; gigs: readonly PlayedGig[] };

const toCents = (euros: number) => Math.round(euros * 100);

const agreed = (fixed: number) => (fixed > 0 ? fixed : null);

function othersComeFirst(own: PreviewLine, lines: readonly PreviewLine[]): boolean {
  const byUnits = own.units > 0 && !own.atMinimum;
  return (
    byUnits && lines.some(({ id, fixed, atMinimum }) => id !== own.id && (fixed > 0 || atMinimum))
  );
}

export function previewSplit({ profit, gigs }: Pool, rule: SplitRule, userId: UserId): CrewSplit {
  const preview = splitPreview(profit, gigs, rule);
  const own = preview.lines.find((line) => line.id === userId);
  return {
    kind: "preview",
    profit: preview.profit,
    bandCut: preview.cut,
    cutPercent: rule.cutPercent,
    cutAfterEngineer: rule.engineerFirst === true && engineerPlayed(gigs),
    shortfall: preview.shortfall,
    units: preview.lines.reduce((sum, line) => sum + line.units, 0),
    own:
      own === undefined
        ? null
        : {
            amount: own.amount,
            units: own.units,
            mixed: own.mixed,
            minimum: own.atMinimum ? rule.minimum : null,
            fixed: agreed(own.fixed),
            othersFirst: othersComeFirst(own, preview.lines),
          },
  };
}

const needsInvoice = ({ amount, paidAt, invoiced }: Share) =>
  toCents(amount) > 0 && paidAt === null && !invoiced;

export function settledSplit(
  settlement: Settlement,
  { profit, gigs }: Pool,
  userId: UserId,
): CrewSplit {
  const own = settlement.shares.filter((share) => share.person.id === userId);
  const amount = own.reduce((sum, share) => sum + toCents(share.amount), 0) / 100;
  const fixed = shareUnits(gigs).find((person) => person.id === userId)?.fixed ?? 0;
  return {
    kind: "settled",
    at: settlement.at,
    profit,
    bandCut: settlement.bandCut,
    shortfall: settledShortfall(settlement, profit),
    own:
      own.length === 0
        ? null
        : {
            amount,
            fixed: toCents(fixed) === toCents(amount) ? agreed(amount) : null,
            toInvoice: own.some((share) => needsInvoice(share)),
          },
  };
}
