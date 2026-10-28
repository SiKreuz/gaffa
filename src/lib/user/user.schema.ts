import { z } from "zod";

import { oneOf, required } from "#lib/forms.js";
import { roles } from "#lib/labels.js";

export const userChangeInputSchema = z.object({
  id: required("Benutzer fehlt"),
  role: oneOf(roles).optional(),
  active: z
    .enum(["0", "1"])
    .transform((value) => value === "1")
    .optional(),
});

export type UserChangeInput = z.output<typeof userChangeInputSchema>;
