import { z } from "zod";

import { gigIdSchema, songIdSchema } from "#lib/ids.js";

export const songSchema = z.object({
  id: songIdSchema,
  title: z.string(),
  durationSec: z.number(),
  notes: z.string(),
});

export type Song = z.output<typeof songSchema>;

export const setlistSongSchema = z.object({
  kind: z.literal("song"),
  songId: songIdSchema,
  title: z.string(),
  durationSec: z.number(),
});

export type SetlistSong = z.output<typeof setlistSongSchema>;

export const setlistTransitionSchema = z.object({
  kind: z.literal("transition"),
  text: z.string(),
});

export type SetlistTransition = z.output<typeof setlistTransitionSchema>;

export const setlistEntrySchema = z.discriminatedUnion("kind", [
  setlistSongSchema,
  setlistTransitionSchema,
]);

export type SetlistEntry = z.output<typeof setlistEntrySchema>;

export const setlistSourceSchema = z.object({
  gigId: gigIdSchema,
  label: z.string(),
  date: z.string(),
  entries: z.array(setlistEntrySchema),
});

export type SetlistSource = z.output<typeof setlistSourceSchema>;
