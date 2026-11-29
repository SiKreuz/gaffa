import { z } from "zod";

import { backlineProviders } from "#lib/enums.js";
import { checkbox, jsonList, oneOf, required, text } from "#lib/forms.js";
import { userIdSchema } from "#lib/ids.js";

export const houseEngineer = "haus";

const soundEngineerChoice = z.union([z.literal(""), z.literal(houseEngineer), userIdSchema]);

const backlineItemInputSchema = z.object({
  name: required("labelMissing"),
  provider: oneOf(backlineProviders),
  note: text(500),
});

export type BacklineItemInput = z.output<typeof backlineItemInputSchema>;

export const techInputSchema = z.object({
  soundEngineer: soundEngineerChoice.default(""),
  riderSent: checkbox,
  techNotes: text(5000),
  backline: jsonList(backlineItemInputSchema),
});

export type TechInput = z.output<typeof techInputSchema>;
