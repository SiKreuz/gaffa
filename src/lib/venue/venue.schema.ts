import { z } from "zod";

import { integer, required, text } from "#lib/forms.js";

export const venueInputSchema = z.object({
  name: required("Bitte einen Namen angeben"),
  address: text(500),
  city: text(200),
  capacity: integer,
  website: text(500),
  loadIn: text(2000),
  stage: text(500),
  notes: text(5000),
});

export type VenueInput = z.output<typeof venueInputSchema>;
