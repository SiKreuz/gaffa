import { z } from "zod";

import { required, text } from "#lib/forms.js";

export const soundEngineerInputSchema = z.object({
  name: required("Bitte einen Namen angeben", 100),
  phone: text(100),
  email: text(200),
});

export type SoundEngineerInput = z.output<typeof soundEngineerInputSchema>;
