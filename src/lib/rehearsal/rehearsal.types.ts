import { z } from "zod";

export const rehearsalSchema = z.object({
  id: z.string(),
  date: z.string(),
  start: z.string(),
  end: z.string(),
  place: z.string(),
  notes: z.string(),
  cancelled: z.boolean(),
});

export type Rehearsal = z.output<typeof rehearsalSchema>;
