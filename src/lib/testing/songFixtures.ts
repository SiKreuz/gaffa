import { faker } from "@faker-js/faker/locale/en";

import {
  setlistSongSchema,
  setlistSourceSchema,
  setlistTransitionSchema,
  songSchema,
} from "#lib/song/song.types.js";
import type {
  SetlistEntry,
  SetlistSong,
  SetlistSource,
  SetlistTransition,
  Song,
} from "#lib/song/song.types.js";

export const buildSong = (overrides: Partial<Song> = {}): Song =>
  songSchema.parse({
    id: faker.string.uuid(),
    title: faker.music.songName(),
    durationSec: faker.number.int({ min: 150, max: 330 }),
    notes: "",
    ...overrides,
  });

export const buildSetlistEntry = (song: Song = buildSong()): SetlistSong =>
  setlistSongSchema.parse({
    kind: "song",
    songId: song.id,
    title: song.title,
    durationSec: song.durationSec,
  });

export const buildSetlistTransition = (text = faker.lorem.words(3)): SetlistTransition =>
  setlistTransitionSchema.parse({ kind: "transition", text });

export const buildSetlistSource = (
  entries: SetlistEntry[],
  overrides: Partial<Omit<SetlistSource, "entries">> = {},
): SetlistSource =>
  setlistSourceSchema.parse({
    gigId: faker.string.uuid(),
    label: faker.music.album(),
    date: faker.date.past().toISOString().slice(0, 10),
    entries,
    ...overrides,
  });
