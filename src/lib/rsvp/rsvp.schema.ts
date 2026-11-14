import { z } from "zod";

import { rsvpAnswers } from "#lib/enums.js";
import { oneOf } from "#lib/forms.js";

export const rsvpInputSchema = z.object({
  answer: oneOf(rsvpAnswers),
});

export type RsvpInput = z.output<typeof rsvpInputSchema>;

export const memberAnswers = [...rsvpAnswers, "open"] as const;

export type MemberAnswer = (typeof memberAnswers)[number];

export const memberRsvpInputSchema = z.object({
  answer: oneOf(memberAnswers),
});
