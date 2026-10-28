import { z } from "zod";

import { backlineProviders, keys } from "#lib/labels.js";

import { soundEngineerSchema } from "./soundEngineer.types";

export const backlineItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  provider: z.enum(keys(backlineProviders)),
  note: z.string(),
});

export type BacklineItem = z.output<typeof backlineItemSchema>;

export const gigTechSchema = z.object({
  soundEngineer: soundEngineerSchema.nullable(),
  houseEngineer: z.boolean(),
  riderSent: z.boolean(),
  stagePlotSent: z.boolean(),
  inputListSent: z.boolean(),
  techNotes: z.string(),
  backline: z.array(backlineItemSchema),
});

export type GigTech = z.output<typeof gigTechSchema>;
