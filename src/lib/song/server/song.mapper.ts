import type { Models, Scalars } from "#lib/server/db.js";

import { setlistEntrySchema, songSchema } from "../song.types";
import type { SetlistEntry, Song } from "../song.types";

type SetlistEntryRow = Scalars<Models.SetlistEntry> & { song: Scalars<Models.Song> };

export function toSong(row: Scalars<Models.Song>): Song {
  return songSchema.parse({
    id: row.id,
    title: row.title,
    durationSec: row.durationSec,
    notes: row.notes,
  });
}

export function toSetlistEntry(row: SetlistEntryRow): SetlistEntry {
  return setlistEntrySchema.parse({
    songId: row.songId,
    title: row.song.title,
    durationSec: row.song.durationSec,
  });
}
