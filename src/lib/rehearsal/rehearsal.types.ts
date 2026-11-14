import { z } from "zod";

import { rsvpAnswers } from "#lib/enums.js";

export const rehearsalSchema = z.object({
  id: z.string(),
  date: z.string(),
  start: z.string(),
  end: z.string(),
  place: z.string(),
  notes: z.string(),
  cancelled: z.boolean(),
  rsvps: z.array(z.object({ userId: z.string(), answer: z.enum(rsvpAnswers) })),
});

export type Rehearsal = z.output<typeof rehearsalSchema>;
