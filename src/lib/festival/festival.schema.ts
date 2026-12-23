import { z } from "zod";

import { isoDate, link, optionalId, required, text, validationMessage } from "#lib/forms.js";
import { venueIdSchema } from "#lib/ids.js";

import { festivalDays, maxFestivalDays } from "./festival";

export const festivalInputSchema = z
  .object({
    name: required("nameRequired"),
    startDate: isoDate,
    endDate: isoDate,
    venueId: optionalId(venueIdSchema),
    link,
    notes: text(5000),
  })
  .refine((festival) => festival.endDate >= festival.startDate, {
    error: validationMessage("lastDayBeforeFirst"),
    path: ["endDate"],
    when: ({ issues }) => issues.length === 0,
  })
  .refine((festival) => festivalDays(festival).length <= maxFestivalDays, {
    error: validationMessage("spanTooLong"),
    path: ["endDate"],
    when: ({ issues }) => issues.length === 0,
  });

export type FestivalInput = z.output<typeof festivalInputSchema>;
