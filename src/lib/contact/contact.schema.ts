import { z } from "zod";

import { jsonList, required, text } from "#lib/forms.js";

export const roles = jsonList(text(100)).transform((list) => [
  ...new Set(list.filter((role) => role !== "")),
]);

export const contactInputSchema = z.object({
  name: required("Bitte einen Namen angeben"),
  company: text(200),
  phone: text(100),
  email: text(200),
  notes: text(5000),
  roles,
});

export type ContactInput = z.output<typeof contactInputSchema>;
