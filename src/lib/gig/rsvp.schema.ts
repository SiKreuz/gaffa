import { z } from "zod";

import { rsvpAnswers } from "#lib/enums.js";
import { oneOf } from "#lib/forms.js";

export const rsvpInputSchema = z.object({
  answer: oneOf(rsvpAnswers),
});

export type RsvpInput = z.output<typeof rsvpInputSchema>;
