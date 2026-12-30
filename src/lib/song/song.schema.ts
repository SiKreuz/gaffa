import { z } from "zod";

import { jsonList, required, text, validationMessage } from "#lib/forms.js";
import { songIdSchema } from "#lib/ids.js";

import { parseSongDuration } from "./song";

const maxDurationSec = 99 * 60 + 59;

const songDuration = z
  .string()
  .default("")
  .transform(parseSongDuration)
  .pipe(
    z
      .number({ error: validationMessage("durationFormat") })
      .max(maxDurationSec, validationMessage("durationTooLong")),
  );

export const songInputSchema = z
  .object({
    title: required("titleRequired"),
    duration: songDuration,
    notes: text(2000),
  })
  .transform(({ duration, ...song }) => ({ ...song, durationSec: duration }));

export type SongInput = z.output<typeof songInputSchema>;

const setlistEntryInput = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("song"), songId: required("songMissing").pipe(songIdSchema) }),
  z.object({ kind: z.literal("transition"), text: text(200) }),
]);

export const setlistInputSchema = z.object({
  entries: jsonList(setlistEntryInput).transform((entries) =>
    entries.filter((entry) => entry.kind === "song" || entry.text !== ""),
  ),
});

export type SetlistInput = z.output<typeof setlistInputSchema>;
