import { z } from "zod";

import { latitude, longitude, picked, pickedIssue } from "#lib/address/address.schema.js";
import { integer, link, required, text } from "#lib/forms.js";

import { postalAddress } from "./venue";

export const venueFieldsSchema = z.object({
  name: required("nameRequired"),
  address: text(500),
  postalCode: text(20),
  city: text(200),
  capacity: integer,
  website: link,
  loadIn: text(2000),
  stage: text(500),
  notes: text(5000),
  lat: latitude,
  lon: longitude,
});

export const venueInputSchema = venueFieldsSchema.refine(
  (venue) => picked({ line: postalAddress(venue), lat: venue.lat, lon: venue.lon }),
  { ...pickedIssue, path: ["address"] },
);

export type VenueInput = z.output<typeof venueInputSchema>;
