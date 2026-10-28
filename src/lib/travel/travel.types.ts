import { z } from "zod";

import { carSchema } from "./car.types";

export const gigTravelSchema = z.object({
  distanceKm: z.number().nullable(),
  durationMin: z.number().nullable(),
  returnKm: z.number().nullable(),
  returnMin: z.number().nullable(),
  people: z.number().nullable(),
  petrolPrice: z.number().nullable(),
  dieselPrice: z.number().nullable(),
  tolls: z.number().nullable(),
  cars: z.array(carSchema),
});

export type GigTravel = z.output<typeof gigTravelSchema>;
