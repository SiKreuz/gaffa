import { z } from "zod";

import { newGigInputSchema } from "#lib/gig/gig.schema.js";
import { createNewGig } from "#lib/gig/server/newGig.service.js";
import { gigIdSchema } from "#lib/ids.js";
import { updateRoutes } from "#lib/travel/server/autoRoute.js";

import { formInput } from "./formInput";
import { basicsFields, dealFields, lineupAct } from "./gigFields";
import { defaultTitle, unknownReference } from "./gigReferences";
import { saveBasics, saveDeal, saveLineup } from "./gigWrites";
import { done, refused, tool } from "./tool";

const createGigInput = z
  .object(basicsFields)
  .partial()
  .required({ date: true })
  .extend({
    status: z
      .enum(["confirmed", "pending"])
      .default("confirmed")
      .describe("confirmed: agreed or played; pending: an offer the band still decides"),
    deal: z.object(dealFields).partial().optional(),
    lineup: z.array(lineupAct).max(20).optional(),
  });

const createGig = tool({
  name: "create_gig",
  description:
    "Creates a gig, for past gigs too. Give a venueId or a title. Deal and line-up are optional and saved right after. Answers (who played) go through set_answer, money through add_ledger_entry.",
  action: "edit",
  input: createGigInput,
  run: async ({ status, deal, lineup, ...basics }, { db }) => {
    const unknown = await unknownReference(db, basics);
    if (unknown !== undefined) {
      return refused(unknown);
    }
    const title = basics.title ?? (basics.venueId ? undefined : await defaultTitle(db, basics));
    const parsed = formInput(newGigInputSchema, { ...basics, title, status });
    if (!parsed.ok) {
      return parsed;
    }
    const created = await createNewGig(db, parsed.data, {});
    if (created === "unknownVenue") {
      return refused("Venue not found; use find_venues.");
    }
    if (created === "pastDate") {
      return refused("A request can't be for a past date.");
    }
    const { id } = created;
    const steps = [
      await saveBasics(db, id, { ...basics, title }),
      ...(deal ? [await saveDeal(db, id, deal)] : []),
      ...(lineup ? [await saveLineup(db, id, lineup)] : []),
    ];
    await updateRoutes([id]);
    const problems = steps.flatMap((step) => (step.ok ? [] : [step.error]));
    return problems.length === 0
      ? done({ id })
      : refused(`Gig ${id} was created, but: ${problems.join(" ")} Fix it with update tools.`);
  },
});

const updateGig = tool({
  name: "update_gig",
  description:
    "Changes the given basics of a gig (title, date, type, venue, tour, headliner, festival, notes, open day); fields left out stay. Status changes happen in Gaffa.",
  action: "edit",
  input: z
    .object(basicsFields)
    .partial()
    .extend({
      id: gigIdSchema,
      dayOpen: z
        .boolean()
        .optional()
        .describe(
          "Only for a festival request still requested that names its festival. true: the day is open, the request spans every festival day (date and openUntil become its first and last day). false: fixes it to one day, the given date or else the current one. Left out: a changed date or festival fixes the day.",
        ),
    }),
  plannedGig: ({ id }) => id,
  run: async ({ id, ...changes }, { db }) => {
    const saved = await saveBasics(db, id, changes);
    await updateRoutes([id]);
    return saved;
  },
});

const setGigDeal = tool({
  name: "set_gig_deal",
  description:
    "Changes the given deal fields of a gig (the plan, not what was paid); fields left out stay.",
  action: "edit",
  input: z.object(dealFields).partial().extend({ gigId: gigIdSchema }),
  plannedGig: ({ gigId }) => gigId,
  run: ({ gigId, ...changes }, { db }) => saveDeal(db, gigId, changes),
});

const setGigLineup = tool({
  name: "set_gig_lineup",
  description: "Replaces the whole line-up of other bands on a gig (empty list clears it).",
  action: "edit",
  input: z.object({ gigId: gigIdSchema, acts: z.array(lineupAct).max(20) }),
  plannedGig: ({ gigId }) => gigId,
  run: ({ gigId, acts }, { db }) => saveLineup(db, gigId, acts),
});

export const gigTools = [createGig, updateGig, setGigDeal, setGigLineup];
