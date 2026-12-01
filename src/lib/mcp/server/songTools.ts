import { z } from "zod";

import { getGig } from "#lib/gig/server/gig.service.js";
import { gigIdSchema, songIdSchema } from "#lib/ids.js";
import type { SongId } from "#lib/ids.js";
import {
  createSong,
  deleteSong,
  getSetlist,
  getSong,
  listSongs,
  updateSetlist,
  updateSong,
} from "#lib/song/server/song.service.js";
import { formatSongDuration, songNumbers } from "#lib/song/song.js";
import { setlistInputSchema, songInputSchema } from "#lib/song/song.schema.js";
import type { SetlistEntry, Song } from "#lib/song/song.types.js";

import { deletion } from "./deletion";
import { formInput, merged } from "./formInput";
import { matching } from "./search";
import { done, refused, tool } from "./tool";

const songFields = {
  title: z.string(),
  duration: z.string().describe("Length as m:ss, e.g. 3:45, or whole minutes"),
  notes: z.string().describe("Key, tuning, who sings, …"),
};

const setlistItem = z.union([
  z.object({ songId: songIdSchema }),
  z.object({
    transition: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .describe("A note between songs: talk, tuning, interlude"),
  }),
]);

const gigNotFound = "Gig not found.";
const songNotFound = "Song not found.";

const songView = (song: Song) => ({
  id: song.id,
  title: song.title,
  duration: formatSongDuration(song.durationSec),
  notes: song.notes,
});

function setlistView(entries: readonly SetlistEntry[]) {
  const numbers = songNumbers(entries);
  return entries.map((entry, index) =>
    entry.kind === "song"
      ? {
          number: numbers[index],
          songId: entry.songId,
          title: entry.title,
          duration: formatSongDuration(entry.durationSec),
        }
      : { transition: entry.text },
  );
}

const findSongs = tool({
  name: "find_songs",
  description:
    "Finds songs of the band's repertoire by part of the title or notes (default: all). Look here before creating one; setlists take these ids.",
  action: "band",
  readOnly: true,
  input: z.object({ query: z.string().optional() }),
  run: async ({ query }, { db }) =>
    done(
      matching(
        (await listSongs(db)).map((song) => songView(song)),
        query,
        (song) => [song.title, song.notes],
      ),
    ),
});

const createSongTool = tool({
  name: "create_song",
  description: "Adds a song to the band's repertoire.",
  action: "edit",
  input: z.object(songFields).partial({ notes: true }),
  run: async (input, { db }) => {
    const parsed = formInput(songInputSchema, input);
    return parsed.ok ? done({ id: await createSong(db, parsed.data) }) : parsed;
  },
});

const updateSongTool = tool({
  name: "update_song",
  description: "Changes the given fields of a song; fields left out stay as they are.",
  action: "edit",
  input: z.object(songFields).partial().extend({ id: songIdSchema }),
  run: async ({ id, ...changes }, { db }) => {
    const current = await getSong(db, id);
    if (!current) {
      return refused(songNotFound);
    }
    const parsed = formInput(songInputSchema, merged(songView(current), changes));
    if (!parsed.ok) {
      return parsed;
    }
    return (await updateSong(db, id, parsed.data)) ? done({ id }) : refused(songNotFound);
  },
});

const deleteSongTool = deletion<SongId>({
  name: "delete_song",
  description: "Deletes a song from the repertoire and from every setlist it is on.",
  id: songIdSchema,
  find: async ({ db }, id) => {
    const song = await getSong(db, id);
    return song && { id: song.id, title: song.title };
  },
  remove: async ({ db }, id) => {
    await deleteSong(db, id);
    return null;
  },
});

const getSetlistTool = tool({
  name: "get_setlist",
  description:
    "Shows a gig's setlist in order: numbered songs with their length, transitions between them, and the total playing time.",
  action: "band",
  readOnly: true,
  input: z.object({ gigId: gigIdSchema }),
  run: async ({ gigId }, { db }) => {
    if (!(await getGig(db, gigId))) {
      return refused(gigNotFound);
    }
    const entries = await getSetlist(db, gigId);
    const total = entries.reduce(
      (sum, entry) => sum + (entry.kind === "song" ? entry.durationSec : 0),
      0,
    );
    return done({
      gigId,
      duration: formatSongDuration(total),
      entries: setlistView(entries),
    });
  },
});

const setSetlist = tool({
  name: "set_setlist",
  description:
    "Replaces a gig's whole setlist (empty list clears it). Each item is a song ({songId}, from find_songs; a song may appear twice) or a transition ({transition: text}).",
  action: "edit",
  input: z.object({ gigId: gigIdSchema, entries: z.array(setlistItem).max(100) }),
  run: async ({ gigId, entries }, { db }) => {
    if (!(await getGig(db, gigId))) {
      return refused(gigNotFound);
    }
    const known = new Set((await listSongs(db)).map((song) => song.id));
    const unknown = entries.flatMap((entry) =>
      "songId" in entry && !known.has(entry.songId) ? [entry.songId] : [],
    );
    if (unknown.length > 0) {
      return refused(`Songs not found: ${unknown.join(", ")}; use find_songs or create_song.`);
    }
    const parsed = formInput(setlistInputSchema, {
      entries: entries.map((entry) =>
        "songId" in entry
          ? { kind: "song", songId: entry.songId }
          : { kind: "transition", text: entry.transition },
      ),
    });
    if (!parsed.ok) {
      return parsed;
    }
    return (await updateSetlist(db, gigId, parsed.data)) ? done({ gigId }) : refused(gigNotFound);
  },
});

export const songTools = [
  findSongs,
  createSongTool,
  updateSongTool,
  deleteSongTool,
  getSetlistTool,
  setSetlist,
];
