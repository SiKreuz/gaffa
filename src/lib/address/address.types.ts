import { z } from "zod";

export const pickedAddressSchema = z.object({
  name: z.string(),
  street: z.string(),
  postalCode: z.string(),
  city: z.string(),
  country: z.string(),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
});
export type PickedAddress = z.output<typeof pickedAddressSchema>;

const addressValueSchema = pickedAddressSchema.extend({
  lat: pickedAddressSchema.shape.lat.nullable(),
  lon: pickedAddressSchema.shape.lon.nullable(),
});
export type AddressValue = z.output<typeof addressValueSchema>;
