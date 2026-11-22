import { z } from "zod";

import { requestOutcomes } from "#lib/enums.js";
import { oneOf, text } from "#lib/forms.js";

export const closeRequestInputSchema = z.object({
  outcome: oneOf(requestOutcomes),
  note: text(5000),
});

export type CloseRequestInput = z.output<typeof closeRequestInputSchema>;
