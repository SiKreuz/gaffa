import { z } from "zod";

import { backlineProviders } from "#lib/enums.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { gigIdSchema, userIdSchema } from "#lib/ids.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { houseEngineer, techInputSchema } from "#lib/tech/tech.schema.js";
import type { GigTech } from "#lib/tech/tech.types.js";

import { formInput, merged } from "./formInput";
import { done, refused, tool } from "./tool";

const house = "house";

const backlineItem = z.object({
  name: z.string(),
  provider: z
    .enum(backlineProviders)
    .describe("Who brings it: venue, band, support act, headliner, or unclear"),
  note: z.string().optional(),
});

function currentTech({
  soundEngineers: [soundEngineer],
  houseEngineer: byHouse,
  riderSent,
  techNotes,
  backline,
}: GigTech) {
  return {
    soundEngineer: byHouse ? houseEngineer : (soundEngineer?.id ?? ""),
    riderSent,
    techNotes,
    backline: backline.map(({ name, provider, note }) => ({ name, provider, note })),
  };
}

function postedEngineer(soundEngineerId: string | null): string {
  if (soundEngineerId === house) {
    return houseEngineer;
  }
  return soundEngineerId ?? "";
}

const setGigTech = tool({
  name: "set_gig_tech",
  description:
    "Changes a gig's tech: who mixed (a crew id from list_members, \"house\" for the venue's engineer, null for nobody), riderSent, techNotes, and the backline (replaced when given). Fields left out stay.",
  action: "edit",
  input: z.object({
    gigId: gigIdSchema,
    soundEngineerId: z
      .union([z.literal(house), userIdSchema])
      .nullable()
      .optional(),
    riderSent: z.boolean().optional(),
    techNotes: z.string().optional(),
    backline: z.array(backlineItem).max(50).optional(),
  }),
  plannedGig: ({ gigId }) => gigId,
  run: async ({ gigId, soundEngineerId, backline, ...changes }, { db }) => {
    const gig = await getGig(db, gigId);
    if (!gig) {
      return refused("Gig not found.");
    }
    const values = merged(currentTech(gig.tech), {
      ...changes,
      soundEngineer: soundEngineerId === undefined ? undefined : postedEngineer(soundEngineerId),
      backline: backline?.map((item) => ({ note: "", ...item })),
    });
    const parsed = formInput(techInputSchema, values);
    if (!parsed.ok) {
      return parsed;
    }
    return (await updateTech(db, gigId, parsed.data))
      ? done({ gigId })
      : refused("The sound engineer must be crew; take the id from list_members.");
  },
});

export const techTools = [setGigTech];
