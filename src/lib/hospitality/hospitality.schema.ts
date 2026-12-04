import { z } from "zod";

import { picked, pickedIssue } from "#lib/address/address.schema.js";
import { lodgingTypes } from "#lib/enums.js";
import {
  checkbox,
  integer,
  jsonList,
  link,
  maxLength,
  number,
  oneOf,
  text,
  time,
  validationMessage,
} from "#lib/forms.js";
import { lodgingIdSchema, userIdSchema } from "#lib/ids.js";
import type { LodgingId, UserId } from "#lib/ids.js";

export const hospitalityInputSchema = z.object({
  catering: checkbox,
  drinks: text(500),
  buyout: number,
  hospitalityNotes: text(5000),
});

export type HospitalityInput = z.output<typeof hospitalityInputSchema>;

export const maxSpots = 20;
const maxGuests = 50;

const lodgingInputSchema = z.object({
  id: z.union([z.literal(""), lodgingIdSchema], validationMessage("invalid")).default(""),
  type: z
    .string()
    .default("")
    .transform((value) => (value === "" ? null : value))
    .pipe(oneOf(lodgingTypes).nullable()),
  name: text(200),
  address: text(500),
  contact: text(200),
  link,
  beds: integer,
  checkIn: time,
  breakfast: z.boolean().default(false),
  paid: z.boolean().default(false),
  notes: text(5000),
  guestIds: z.array(userIdSchema).max(maxGuests, validationMessage("invalid")).default([]),
  lat: z.number().min(-90).max(90).nullable().default(null),
  lon: z.number().min(-180).max(180).nullable().default(null),
});

export const lodgingMaxLengths = {
  name: maxLength(lodgingInputSchema.shape.name),
  contact: maxLength(lodgingInputSchema.shape.contact),
  notes: maxLength(lodgingInputSchema.shape.notes),
};

const pickedLodgingSchema = lodgingInputSchema.refine(
  (spot) => picked({ line: spot.address, lat: spot.lat, lon: spot.lon }),
  pickedIssue,
);

export type LodgingInput = z.output<typeof lodgingInputSchema>;

export type LodgingFormRow = Omit<
  Required<z.input<typeof lodgingInputSchema>>,
  "id" | "guestIds"
> & {
  id: LodgingId | "";
  guestIds: UserId[];
};

function eachGuestOnce(spots: LodgingInput[]): boolean {
  const guestIds = spots.flatMap((spot) => spot.guestIds);
  return new Set(guestIds).size === guestIds.length;
}

export const accommodationInputSchema = z.object({
  notNeeded: checkbox,
  spots: jsonList(pickedLodgingSchema)
    .refine((spots) => spots.length <= maxSpots, validationMessage("tooManySpots"))
    .refine(eachGuestOnce, validationMessage("guestTwice")),
});

export type AccommodationInput = z.output<typeof accommodationInputSchema>;

export const placeGuestInputSchema = z.object({ sleeps: checkbox });
