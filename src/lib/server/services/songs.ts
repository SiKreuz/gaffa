import { byPosition, compareText } from "#lib/sort.js";

import { newId, positioned, transaction } from "../db";
import type { Db, Reader } from "../db";

export type SongInput = {
  title: string;
  durationSec: number;
  notes: string;
};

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

export async function listSongs(db: Reader) {
  const songs = await db.orm.Song.select("id", "title", "durationSec", "notes").all();
  return songs.toSorted((a, b) => compareText(a.title, b.title));
}

export async function getSetlist(db: Reader, gigId: string) {
  const entries = await db.orm.SetlistEntry.where({ gigId }).include("song").all();
  return entries
    .toSorted(byPosition)
    .map(({ songId, song }) => ({ songId, title: song.title, durationSec: song.durationSec }));
}

export async function updateSetlist(db: Db, gigId: string, songIds: string[]) {
  await transaction(db, async (tx) => {
    await tx.orm.SetlistEntry.where({ gigId }).deleteAll();
    await tx.orm.SetlistEntry.createAndCount(
      positioned(
        { gigId },
        songIds.map((songId) => ({ songId })),
      ),
    );
  });
}

export type SongSummary = Awaited<ReturnType<typeof listSongs>>[number];
export type SetlistEntry = Awaited<ReturnType<typeof getSetlist>>[number];
