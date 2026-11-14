import { z } from "zod";

import { isoDate, text, time, validationMessage } from "#lib/forms.js";

const requiredTime = time.refine((value) => value !== "", validationMessage("timeRequired"));

export const rehearsalInputSchema = z
  .object({
    date: isoDate,
    start: requiredTime,
    end: requiredTime,
    place: text(200),
    notes: text(2000),
  })
  .refine((rehearsal) => rehearsal.end > rehearsal.start, {
    message: validationMessage("endAfterStart"),
    path: ["end"],
  });

export type RehearsalInput = z.output<typeof rehearsalInputSchema>;
