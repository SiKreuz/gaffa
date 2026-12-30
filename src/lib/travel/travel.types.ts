import { z } from "zod";

import { routeProblems } from "#lib/enums.js";
import { carIdSchema, userIdSchema } from "#lib/ids.js";

import { carSchema, crewCarSchema } from "./car.types";

export const gigTravelSchema = z.object({
  distanceKm: z.number().nullable(),
  durationMin: z.number().nullable(),
  returnKm: z.number().nullable(),
  returnMin: z.number().nullable(),
  routeError: z.enum(routeProblems).nullable(),
  petrolPrice: z.number().nullable(),
  dieselPrice: z.number().nullable(),
  tolls: z.number().nullable(),
  cars: z.array(carSchema),
  ownTravel: z.boolean(),
  passengers: z.array(z.object({ carId: carIdSchema, userId: userIdSchema })),
});

export type GigTravel = z.output<typeof gigTravelSchema>;

export const travelDefaultsSchema = gigTravelSchema.pick({
  petrolPrice: true,
  dieselPrice: true,
  cars: true,
});

export type TravelDefaults = z.output<typeof travelDefaultsSchema>;

export const crewTravelSchema = gigTravelSchema
  .pick({
    distanceKm: true,
    durationMin: true,
    returnKm: true,
    returnMin: true,
    passengers: true,
  })
  .extend({ cars: z.array(crewCarSchema) });

export type CrewTravel = z.output<typeof crewTravelSchema>;
