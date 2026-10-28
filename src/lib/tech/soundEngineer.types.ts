import { z } from "zod";

export const soundEngineerSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  email: z.string(),
});

export type SoundEngineer = z.output<typeof soundEngineerSchema>;
