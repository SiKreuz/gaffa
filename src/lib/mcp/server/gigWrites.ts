import { dealInputSchema } from "#lib/deal/deal.schema.js";
import { updateDeal } from "#lib/deal/server/deal.service.js";
import { gigBasicsInputSchema, lineupInputSchema } from "#lib/gig/gig.schema.js";
import { getGig, updateBasics } from "#lib/gig/server/gig.service.js";
import type { BasicsOutcome } from "#lib/gig/server/gig.service.js";
import { updateLineup } from "#lib/gig/server/lineup.service.js";
import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";

import { formInput, merged } from "./formInput";
import type { Outcome } from "./formInput";
import { lineupFormValue } from "./gigFields";
import type { LineupAct } from "./gigFields";
import { unknownReference } from "./gigReferences";
import type { References } from "./gigReferences";
import { done, refused } from "./tool";

const gigNotFound = "Gig not found.";
const booksLocked =
  "The gig or its tour is settled; its books are locked. Reopen the settlement in Gaffa first.";

const basicsRefusals: Partial<Record<BasicsOutcome, string>> = {
  notFound: gigNotFound,
  booksLocked,
  dayNotOpenable:
    "Only a festival request that is still requested and names its festival can leave its day open.",
};

type Values = Record<string, unknown>;

export async function saveBasics(
  db: Db,
  id: GigId,
  { dayOpen, ...changes }: Values & References & { dayOpen?: boolean },
): Promise<Outcome<unknown>> {
  const gig = await getGig(db, id);
  if (!gig) {
    return refused(gigNotFound);
  }
  const unknown = await unknownReference(db, changes);
  if (unknown !== undefined) {
    return refused(unknown);
  }
  const parsed = formInput(
    gigBasicsInputSchema,
    merged({ ...gig.basics, answerBy: undefined }, changes),
  );
  if (!parsed.ok) {
    return parsed;
  }
  const posted = dayOpen === undefined ? parsed.data : { ...parsed.data, dayOpen };
  const saved = await updateBasics(db, id, posted);
  const refusal = basicsRefusals[saved];
  return refusal === undefined ? done({ id }) : refused(refusal);
}

export async function saveDeal(db: Db, id: GigId, changes: Values): Promise<Outcome<unknown>> {
  const gig = await getGig(db, id);
  if (!gig) {
    return refused(gigNotFound);
  }
  const parsed = formInput(dealInputSchema, merged(gig.deal, changes));
  if (!parsed.ok) {
    return parsed;
  }
  return (await updateDeal(db, id, parsed.data)) ? done({ id }) : refused(gigNotFound);
}

export async function saveLineup(
  db: Db,
  id: GigId,
  acts: readonly LineupAct[],
): Promise<Outcome<unknown>> {
  const parsed = formInput(lineupInputSchema, { acts: lineupFormValue(acts) });
  if (!parsed.ok) {
    return parsed;
  }
  const saved = await updateLineup(db, id, parsed.data.acts);
  if (saved === "unknownAct") {
    return refused("A band in the line-up was not found; use find_acts.");
  }
  return saved ? done({ id }) : refused(gigNotFound);
}
