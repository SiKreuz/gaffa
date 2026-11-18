import { z } from "zod";

import { backlineProviders } from "#lib/enums.js";
import { memberSchema } from "#lib/user/user.types.js";

export const backlineItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  provider: z.enum(backlineProviders),
  note: z.string(),
});

export type BacklineItem = z.output<typeof backlineItemSchema>;

export const gigTechSchema = z.object({
  soundEngineer: memberSchema.nullable(),
  houseEngineer: z.boolean(),
  riderSent: z.boolean(),
  techNotes: z.string(),
  backline: z.array(backlineItemSchema),
});

export type GigTech = z.output<typeof gigTechSchema>;
