import { z } from "zod";

export const songSchema = z.object({
  id: z.string(),
  title: z.string(),
  durationSec: z.number(),
  notes: z.string(),
});

export type Song = z.output<typeof songSchema>;

export const setlistEntrySchema = z.object({
  songId: z.string(),
  title: z.string(),
  durationSec: z.number(),
});

export type SetlistEntry = z.output<typeof setlistEntrySchema>;
