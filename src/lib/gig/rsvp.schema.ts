import { z } from "zod";

import { oneOf } from "#lib/forms.js";
import { rsvpAnswers } from "#lib/labels.js";

export const rsvpInputSchema = z.object({
  answer: oneOf(rsvpAnswers),
});

export type RsvpInput = z.output<typeof rsvpInputSchema>;
