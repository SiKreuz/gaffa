import { gigLabel } from "#lib/gig/calendar.js";
import { dayText } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { setlistEntrySchema, setlistSourceSchema, songSchema } from "../song.types";
import type { SetlistEntry, SetlistSource, Song } from "../song.types";

type SetlistEntryRow = Scalars<Models.SetlistEntry> & { song: Scalars<Models.Song> | null };

type SourceGig = Pick<Scalars<Models.Gig>, "id" | "title" | "date"> & {
  venue: { name: string } | null;
};

export function toSong(row: Scalars<Models.Song>): Song {
  return songSchema.parse({
    id: row.id,
    title: row.title,
    durationSec: row.durationSec,
    notes: row.notes,
  });
}

export function toSetlistEntry(row: SetlistEntryRow): SetlistEntry {
  if (row.song === null) {
    return setlistEntrySchema.parse({ kind: "transition", text: row.text });
  }
  return setlistEntrySchema.parse({
    kind: "song",
    songId: row.song.id,
    title: row.song.title,
    durationSec: row.song.durationSec,
  });
}

export function toSetlistSource(
  gig: SourceGig,
  entries: readonly SetlistEntryRow[],
): SetlistSource {
  return setlistSourceSchema.parse({
    gigId: gig.id,
    label: gigLabel(gig),
    date: dayText(gig.date),
    entries: entries.map((row) => toSetlistEntry(row)),
  });
}
