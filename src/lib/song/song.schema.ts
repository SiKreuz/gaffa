import { z } from "zod";

import { jsonList, required, text } from "#lib/forms.js";

import { parseSongDuration } from "./song";

const songDuration = z
  .string()
  .default("")
  .transform(parseSongDuration)
  .pipe(z.number({ error: "Dauer als m:ss angeben" }));

export const songInputSchema = z
  .object({
    title: required("Bitte einen Titel angeben"),
    duration: songDuration,
    notes: text(2000),
  })
  .transform(({ duration, ...song }) => ({ ...song, durationSec: duration }));

export type SongInput = z.output<typeof songInputSchema>;

export const setlistInputSchema = z.object({
  songs: jsonList(z.object({ songId: required("Song fehlt") })),
});

export type SetlistInput = z.output<typeof setlistInputSchema>;
