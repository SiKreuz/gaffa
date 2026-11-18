import { z } from "zod";

import { integer, link, required, text } from "#lib/forms.js";

export const venueInputSchema = z.object({
  name: required("nameRequired"),
  address: text(500),
  postalCode: text(20),
  city: text(200),
  capacity: integer,
  website: link,
  loadIn: text(2000),
  stage: text(500),
  notes: text(5000),
});

export type VenueInput = z.output<typeof venueInputSchema>;
