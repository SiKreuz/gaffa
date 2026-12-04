import { z } from "zod";

import { actRefSchema } from "#lib/act/act.types.js";
import { bookingOptionSchema } from "#lib/booking/booking.types.js";
import { contactSummarySchema } from "#lib/contact/contact.types.js";
import { requestPlanSchema } from "#lib/discord/discord.types.js";
import { festivalSummarySchema } from "#lib/festival/festival.types.js";
import { tourSchema } from "#lib/tour/tour.types.js";
import { venueSummarySchema } from "#lib/venue/venue.types.js";

const newGigChoicesSchema = z.object({
  venues: z.array(venueSummarySchema),
  acts: z.array(actRefSchema),
  festivals: z.array(festivalSummarySchema),
  contacts: z.array(contactSummarySchema),
  tours: z.array(tourSchema),
  options: z.array(bookingOptionSchema),
  answerDays: z.number().int().nullable(),
  request: requestPlanSchema,
});

export type NewGigChoices = z.output<typeof newGigChoicesSchema>;
