import { z } from "zod";

import { backlineProviders } from "#lib/enums.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { gigIdSchema, userIdSchema } from "#lib/ids.js";
import type { UserId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import { saveTech } from "#lib/tech/server/tech.service.js";
import { techInputSchema } from "#lib/tech/tech.schema.js";
import type { GigTech } from "#lib/tech/tech.types.js";

import { formInput, merged } from "./formInput";
import { done, refused, tool } from "./tool";

const backlineItem = z.object({
  name: z.string(),
  provider: z
    .enum(backlineProviders)
    .describe("Who brings it: venue, band, support act, headliner, or unclear"),
  note: z.string().optional(),
});

function currentTech({ soundEngineers, houseEngineer, riderSent, techNotes, backline }: GigTech) {
  return {
    soundEngineers: soundEngineers.map((engineer) => engineer.id),
    houseEngineer: houseEngineer && soundEngineers.length === 0,
    riderSent,
    techNotes,
    backline: backline.map(({ name, provider, note }) => ({ name, provider, note })),
  };
}

type Mixing = { soundEngineerIds?: UserId[]; houseEngineer?: boolean };

function mixing({ soundEngineerIds, houseEngineer }: Mixing) {
  if (houseEngineer === true) {
    return { houseEngineer, soundEngineers: soundEngineerIds ?? [] };
  }
  return {
    houseEngineer: soundEngineerIds === undefined ? houseEngineer : false,
    soundEngineers: soundEngineerIds,
  };
}

const setGigTech = tool({
  name: "set_gig_tech",
  description:
    "Changes a gig's tech: who mixes (soundEngineerIds, crew ids from list_members; the list replaces everyone picked so far and [] means nobody), houseEngineer (true when the venue provides the engineer, which takes off everyone picked), riderSent, techNotes, and the backline (replaced when given). Fields left out stay.",
  action: "edit",
  input: z.strictObject(
    {
      gigId: gigIdSchema,
      soundEngineerIds: z.array(userIdSchema).max(20).optional(),
      houseEngineer: z.boolean().optional(),
      riderSent: z.boolean().optional(),
      techNotes: z.string().optional(),
      backline: z.array(backlineItem).max(50).optional(),
    },
    "Unknown field. Who mixes goes into soundEngineerIds (a list of crew ids) or houseEngineer.",
  ),
  plannedGig: ({ gigId }) => gigId,
  run: ({ gigId, soundEngineerIds, houseEngineer, backline, ...changes }, { db }) =>
    transaction(db, async (tx) => {
      const gig = await getGig(tx, gigId);
      if (!gig) {
        return refused("Gig not found.");
      }
      const values = merged(currentTech(gig.tech), {
        ...changes,
        ...mixing({ soundEngineerIds, houseEngineer }),
        backline: backline?.map((item) => ({ note: "", ...item })),
      });
      const parsed = formInput(techInputSchema, values);
      if (!parsed.ok) {
        return parsed;
      }
      return (await saveTech(tx, gigId, parsed.data))
        ? done({ gigId })
        : refused("Every sound engineer must be crew; take the ids from list_members.");
    }),
});

export const techTools = [setGigTech];
