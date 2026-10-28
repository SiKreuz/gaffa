import { z } from "zod";

import { required, text } from "#lib/forms.js";

export const contactInputSchema = z.object({
  name: required("Bitte einen Namen angeben"),
  company: text(200),
  phone: text(100),
  email: text(200),
  notes: text(5000),
});

export type ContactInput = z.output<typeof contactInputSchema>;
