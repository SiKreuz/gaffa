import { newId, positioned, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";
import { byPosition, compareText } from "#lib/sort.js";

import type { SetlistInput, SongInput } from "../song.schema";
import type { SetlistEntry, Song } from "../song.types";
import { toSetlistEntry, toSong } from "./song.mapper";

export function createSong(db: Db, input: SongInput): Promise<string> {
  return transaction(db, async (tx) => {
    const id = newId();
    await tx.orm.Song.create({ id, ...input });
    return id;
  });
}

export async function updateSong(db: Db, id: string, input: SongInput) {
  await transaction(db, (tx) => tx.orm.Song.where({ id }).update(input));
}

export async function deleteSong(db: Db, id: string) {
  await transaction(db, (tx) => tx.orm.Song.where({ id }).delete());
}

export async function listSongs(db: Reader): Promise<Song[]> {
  const rows = await db.orm.Song.all();
  return rows.map((row) => toSong(row)).toSorted((a, b) => compareText(a.title, b.title));
}

export async function getSetlist(db: Reader, gigId: string): Promise<SetlistEntry[]> {
  const rows = await db.orm.SetlistEntry.where({ gigId }).include("song").all();
  return rows.toSorted(byPosition).map((row) => toSetlistEntry(row));
}

export async function updateSetlist(db: Db, gigId: string, input: SetlistInput) {
  await transaction(db, async (tx) => {
    await tx.orm.SetlistEntry.where({ gigId }).deleteAll();
    await tx.orm.SetlistEntry.createAndCount(
      positioned(
        { gigId },
        input.songs.map(({ songId }) => ({ songId })),
      ),
    );
  });
}
