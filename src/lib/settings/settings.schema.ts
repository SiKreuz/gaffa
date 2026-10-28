import { z } from "zod";

import { requiredNumber, text } from "#lib/forms.js";

export const settingsInputSchema = z.object({
  homeAddress: text(500),
  bandSize: requiredNumber(4).pipe(z.number().int("Ganze Zahl angeben").min(1, "Mindestens 1")),
  petrolPrice: requiredNumber(1.8),
  dieselPrice: requiredNumber(1.7),
});

export type SettingsInput = z.output<typeof settingsInputSchema>;
