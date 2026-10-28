import { z } from "zod";

import { checkbox, jsonList, oneOf, required, text } from "#lib/forms.js";
import { backlineProviders } from "#lib/labels.js";

export const houseEngineer = "haus";

const backlineItemInputSchema = z.object({
  name: required("Bezeichnung fehlt"),
  provider: oneOf(backlineProviders),
  note: text(500),
});

export type BacklineItemInput = z.output<typeof backlineItemInputSchema>;

export const techInputSchema = z.object({
  soundEngineer: z.string().default(""),
  riderSent: checkbox,
  stagePlotSent: checkbox,
  inputListSent: checkbox,
  techNotes: text(5000),
  backline: jsonList(backlineItemInputSchema),
});

export type TechInput = z.output<typeof techInputSchema>;
