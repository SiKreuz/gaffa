import { z } from "zod";

import { roles } from "#lib/enums.js";
import { oneOf, required } from "#lib/forms.js";

export const userChangeInputSchema = z.object({
  id: required("userMissing"),
  role: oneOf(roles),
});

export type UserChangeInput = z.output<typeof userChangeInputSchema>;
