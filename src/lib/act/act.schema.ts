import { z } from "zod";

import { link, required, text } from "#lib/forms.js";

export const actInputSchema = z.object({
  name: required("nameRequired"),
  city: text(200),
  link,
  notes: text(5000),
});

export type ActInput = z.output<typeof actInputSchema>;
