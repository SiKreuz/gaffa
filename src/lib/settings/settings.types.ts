import { z } from "zod";

export const settingsSchema = z.object({
  homeAddress: z.string(),
  petrolPrice: z.number(),
  dieselPrice: z.number(),
});

export type Settings = z.output<typeof settingsSchema>;
