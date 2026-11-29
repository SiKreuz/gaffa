import { z } from "zod";

import { jsonList, number, required } from "#lib/forms.js";
import { carIdSchema } from "#lib/ids.js";

export const tourInputSchema = z.object({
  name: required("nameRequired"),
});

export type TourInput = z.output<typeof tourInputSchema>;

export const tourTravelInputSchema = z.object({
  petrolPrice: number,
  dieselPrice: number,
  carIds: jsonList(carIdSchema),
});

export type TourTravelInput = z.output<typeof tourTravelInputSchema>;
