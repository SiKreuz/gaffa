import { z } from "zod";

import { backlineProviders } from "#lib/enums.js";
import { checkbox, jsonList, oneOf, required, text, validationMessage } from "#lib/forms.js";
import { userIdSchema } from "#lib/ids.js";

const soundEngineers = jsonList(userIdSchema).transform((ids) => [...new Set(ids)]);

const backlineItemInputSchema = z.object({
  name: required("labelMissing"),
  provider: oneOf(backlineProviders),
  note: text(500),
});

export type BacklineItemInput = z.output<typeof backlineItemInputSchema>;

export const techInputSchema = z
  .object({
    soundEngineers,
    houseEngineer: checkbox,
    riderSent: checkbox,
    techNotes: text(5000),
    backline: jsonList(backlineItemInputSchema),
  })
  .refine((tech) => !tech.houseEngineer || tech.soundEngineers.length === 0, {
    path: ["soundEngineers"],
    message: validationMessage("houseEngineerAlone"),
  });

export type TechInput = z.output<typeof techInputSchema>;
