import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import type { SongId } from "#lib/ids.js";
import { buildSongInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import {
  createSong,
  deleteSong,
  getSetlist,
  getSong,
  listSetlistSources,
  listSongs,
  updateSetlist,
  updateSong,
} from "./song.service";

const song = (songId: SongId) => ({ kind: "song" as const, songId });

describe("songs", () => {
  test("lists songs by title as DTOs", async ({ db }) => {
    const intro = buildSongInput({ title: "Intro" });
    const id = await createSong(db, intro);
    const encore = buildSongInput({ title: "ausklang" });
    const encoreId = await createSong(db, encore);

    const songs = await listSongs(db);

    expect(songs).toStrictEqual([
      { id: encoreId, ...encore },
      { id, ...intro },
    ]);
  });

  test("updates and deletes a song", async ({ db }) => {
    const id = await createSong(db, buildSongInput());
    const changed = buildSongInput();

    await updateSong(db, id, changed);
    const updated = await listSongs(db);
    await deleteSong(db, id);
    const remaining = await listSongs(db);

    expect(updated).toStrictEqual([{ id, ...changed }]);
    expect(remaining).toStrictEqual([]);
  });

  test("replaces the setlist in order", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const intro = buildSongInput();
    const hit = buildSongInput();
    const first = await createSong(db, intro);
    const second = await createSong(db, hit);
    const text = faker.lorem.words(3);
    await updateSetlist(db, id, { entries: [first, second, first].map((songId) => song(songId)) });

    await updateSetlist(db, id, {
      entries: [song(second), { kind: "transition", text }, song(first)],
    });
    const setlist = await getSetlist(db, id);

    expect(setlist).toStrictEqual([
      { kind: "song", songId: second, title: hit.title, durationSec: hit.durationSec },
      { kind: "transition", text },
      { kind: "song", songId: first, title: intro.title, durationSec: intro.durationSec },
    ]);
  });

  test("drops deleted songs from the setlist", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const intro = buildSongInput();
    const hit = buildSongInput();
    const first = await createSong(db, intro);
    const second = await createSong(db, hit);
    await updateSetlist(db, id, { entries: [first, second].map((songId) => song(songId)) });

    await deleteSong(db, first);
    const setlist = await getSetlist(db, id);

    expect(setlist).toStrictEqual([
      { kind: "song", songId: second, title: hit.title, durationSec: hit.durationSec },
    ]);
  });

  test("saves the setlist without songs deleted meanwhile", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const hit = buildSongInput();
    const kept = await createSong(db, hit);
    const deleted = await createSong(db, buildSongInput());
    await deleteSong(db, deleted);

    const found = await updateSetlist(db, id, { entries: [song(deleted), song(kept)] });
    const setlist = await getSetlist(db, id);

    expect(found).toBe(true);
    expect(setlist).toStrictEqual([
      { kind: "song", songId: kept, title: hit.title, durationSec: hit.durationSec },
    ]);
  });

  test("clears the setlist", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const songId = await createSong(db, buildSongInput());
    await updateSetlist(db, id, {
      entries: [song(songId), { kind: "transition", text: faker.lorem.words(2) }],
    });

    await updateSetlist(db, id, { entries: [] });
    const setlist = await getSetlist(db, id);

    expect(setlist).toStrictEqual([]);
  });
});

describe("songs with unknown ids", () => {
  test("finds a song by id and undefined for an unknown one", async ({ db }) => {
    const hit = buildSongInput();
    const id = await createSong(db, hit);

    const found = [await getSong(db, id), await getSong(db, fakeId("song"))];

    expect(found).toStrictEqual([{ id, ...hit }, undefined]);
  });

  test("reports whether the song exists", async ({ db }) => {
    const id = await createSong(db, buildSongInput());
    const unknown = fakeId("song");
    const hit = buildSongInput();

    const found = [await updateSong(db, id, hit), await updateSong(db, unknown, hit)];

    expect(found).toStrictEqual([true, false]);
  });

  test("reports whether the gig of a setlist exists", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const found = [
      await updateSetlist(db, id, { entries: [] }),
      await updateSetlist(db, fakeId("gig"), { entries: [] }),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});

describe("setlist sources", () => {
  test("lists the other gigs with a setlist, newest first", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const venue = await insertVenue();
    const current = await insertGig({ date: "2026-12-01" });
    const older = await insertGig({ date: "2026-03-01" });
    const newer = await insertGig({ date: "2026-09-01", venueId: venue.id });
    await insertGig({ date: "2026-10-01" });
    const hit = buildSongInput();
    const songId = await createSong(db, hit);
    const text = faker.lorem.words(3);
    await updateSetlist(db, current.id, { entries: [song(songId)] });
    await updateSetlist(db, older.id, { entries: [{ kind: "transition", text }, song(songId)] });
    await updateSetlist(db, newer.id, { entries: [song(songId)] });

    const sources = await listSetlistSources(db, current.id);

    const entry = { kind: "song", songId, title: hit.title, durationSec: hit.durationSec };

    expect(sources).toStrictEqual([
      {
        gigId: newer.id,
        label: `${newer.title} · ${venue.name}`,
        date: newer.date,
        entries: [entry],
      },
      {
        gigId: older.id,
        label: older.title,
        date: older.date,
        entries: [{ kind: "transition", text }, entry],
      },
    ]);
  });
});
