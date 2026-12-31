import { z } from "zod";

import { checkbox, decimal, integer, jsonList, number } from "#lib/forms.js";
import { carIdSchema } from "#lib/ids.js";

const unlessHidden = <T extends z.ZodType>(field: T) =>
  z.union([z.undefined(), field], {
    error: ({ errors }) => errors.at(-1)?.[0]?.message,
  });

export const travelInputSchema = z.object({
  distanceKm: number,
  durationMin: integer,
  returnKm: unlessHidden(number),
  returnMin: unlessHidden(integer),
  petrolPrice: decimal,
  dieselPrice: decimal,
  tolls: number,
  carIds: jsonList(carIdSchema),
  ownTravel: checkbox,
});

export type TravelInput = z.output<typeof travelInputSchema>;

export const placePassengerInputSchema = z.object({ seated: checkbox });
