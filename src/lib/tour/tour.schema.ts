import { z } from "zod";

import { integer, jsonList, number, required } from "#lib/forms.js";

export const tourInputSchema = z.object({
  name: required("Bitte einen Namen angeben"),
});

export type TourInput = z.output<typeof tourInputSchema>;

export const tourTravelInputSchema = z.object({
  people: integer,
  petrolPrice: number,
  dieselPrice: number,
  carIds: jsonList(z.string()),
});

export type TourTravelInput = z.output<typeof tourTravelInputSchema>;
