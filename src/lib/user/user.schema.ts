import { z } from "zod";

import { roles } from "#lib/enums.js";
import { oneOf, required } from "#lib/forms.js";

export const userChangeInputSchema = z.object({
  id: required("userMissing"),
  role: oneOf(roles).optional(),
  active: z
    .enum(["0", "1"])
    .transform((value) => value === "1")
    .optional(),
});

export type UserChangeInput = z.output<typeof userChangeInputSchema>;
