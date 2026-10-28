import { z } from "zod";

import { integer, jsonList, number } from "#lib/forms.js";

export const travelInputSchema = z.object({
  distanceKm: number,
  durationMin: integer,
  returnKm: number,
  returnMin: integer,
  people: integer,
  petrolPrice: number,
  dieselPrice: number,
  tolls: number,
  carIds: jsonList(z.string()),
});

export type TravelInput = z.output<typeof travelInputSchema>;
