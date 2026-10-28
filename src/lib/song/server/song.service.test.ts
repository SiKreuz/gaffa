import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { buildSongInput, test } from "#lib/server/testing.js";

import {
  createSong,
  deleteSong,
  getSetlist,
  listSongs,
  updateSetlist,
  updateSong,
} from "./song.service";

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
    await updateSetlist(db, id, {
      songs: [{ songId: first }, { songId: second }, { songId: first }],
    });

    await updateSetlist(db, id, { songs: [{ songId: second }, { songId: first }] });
    const setlist = await getSetlist(db, id);

    expect(setlist).toStrictEqual([
      { songId: second, title: hit.title, durationSec: hit.durationSec },
      { songId: first, title: intro.title, durationSec: intro.durationSec },
    ]);
  });

  test("drops deleted songs from the setlist", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const intro = buildSongInput();
    const hit = buildSongInput();
    const first = await createSong(db, intro);
    const second = await createSong(db, hit);
    await updateSetlist(db, id, { songs: [{ songId: first }, { songId: second }] });

    await deleteSong(db, first);
    const setlist = await getSetlist(db, id);

    expect(setlist).toStrictEqual([
      { songId: second, title: hit.title, durationSec: hit.durationSec },
    ]);
  });

  test("clears the setlist", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateSetlist(db, id, { songs: [{ songId: await createSong(db, buildSongInput()) }] });

    await updateSetlist(db, id, { songs: [] });
    const setlist = await getSetlist(db, id);

    expect(setlist).toStrictEqual([]);
  });
});

describe("songs with unknown ids", () => {
  test("reports whether the song exists", async ({ db }) => {
    const id = await createSong(db, buildSongInput());
    const unknown = faker.string.uuid();
    const hit = buildSongInput();

    const found = [await updateSong(db, id, hit), await updateSong(db, unknown, hit)];

    expect(found).toStrictEqual([true, false]);
  });

  test("reports whether the gig of a setlist exists", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const found = [
      await updateSetlist(db, id, { songs: [] }),
      await updateSetlist(db, faker.string.uuid(), { songs: [] }),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});
