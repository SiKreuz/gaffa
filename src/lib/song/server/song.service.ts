import { hasGig } from "#lib/gig/server/gig.service.js";
import { setlistEntryIdSchema, songIdSchema } from "#lib/ids.js";
import type { GigId, SongId } from "#lib/ids.js";
import { newId, positioned, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { byPosition, compareText } from "#lib/sort.js";

import { songIdsIn } from "../song";
import type { SetlistInput, SongInput } from "../song.schema";
import type { SetlistEntry, SetlistSource, Song } from "../song.types";
import { toSetlistEntry, toSetlistSource, toSong } from "./song.mapper";

export function createSong(db: Db, input: SongInput): Promise<SongId> {
  return transaction(db, async (tx) => {
    const id = newId(songIdSchema);
    await tx.orm.Song.create({ id, ...input });
    return id;
  });
}

export function updateSong(db: Db, id: SongId, input: SongInput): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.Song.where({ id }).updateFirst(input)) !== null,
  );
}

export async function deleteSong(db: Db, id: SongId): Promise<void> {
  await transaction(db, (tx) => tx.orm.Song.where({ id }).deleteFirst());
}

export async function getSong(db: Reader, id: SongId): Promise<Song | undefined> {
  const row = await db.orm.Song.where({ id }).first();
  return row === null ? undefined : toSong(row);
}

export async function listSongs(db: Reader): Promise<Song[]> {
  const rows = await db.orm.Song.all();
  return rows.map((row) => toSong(row)).toSorted((a, b) => compareText(a.title, b.title));
}

export async function getSetlist(db: Reader, gigId: GigId): Promise<SetlistEntry[]> {
  const rows = await db.orm.SetlistEntry.where({ gigId }).include("song").all();
  return rows.toSorted(byPosition).map((row) => toSetlistEntry(row));
}

export async function listSetlistSources(db: Reader, gigId: GigId): Promise<SetlistSource[]> {
  const rows = await db.orm.SetlistEntry.include("song")
    .include("gig", (gig) =>
      gig.select("id", "title", "date").include("venue", (venue) => venue.select("name")),
    )
    .all();
  const byGig = Map.groupBy(
    rows.filter((row) => row.gigId !== gigId).toSorted(byPosition),
    (row) => row.gigId,
  );
  return [...byGig.values()]
    .flatMap((entries) => {
      const gig = entries[0]?.gig;
      return gig ? [toSetlistSource(gig, entries)] : [];
    })
    .toSorted((a, b) => b.date.localeCompare(a.date));
}

export function updateSetlist(db: Db, gigId: GigId, input: SetlistInput): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId))) {
      return false;
    }
    const songs = await existingSongIds(tx, input.entries);
    await tx.orm.SetlistEntry.where({ gigId }).deleteAll();
    await tx.orm.SetlistEntry.createAndCount(
      positioned(
        setlistEntryIdSchema,
        { gigId },
        input.entries
          .filter((entry) => entry.kind === "transition" || songs.has(entry.songId))
          .map((entry) =>
            entry.kind === "song" ? { songId: entry.songId } : { songId: null, text: entry.text },
          ),
      ),
    );
    return true;
  });
}

async function existingSongIds(tx: Tx, entries: SetlistInput["entries"]): Promise<Set<SongId>> {
  const ids = [...songIdsIn(entries)];
  const rows = await tx.orm.Song.where((song) => song.id.in(ids))
    .select("id")
    .all();
  return new Set(rows.map((row) => songIdSchema.parse(row.id)));
}
