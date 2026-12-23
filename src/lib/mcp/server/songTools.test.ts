import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { songIdSchema } from "#lib/ids.js";
import { callAs, createdId } from "#lib/server/mcpTesting.js";
import { buildSongInput, test } from "#lib/server/testing.js";
import { createSong, getSetlist, getSong, updateSetlist } from "#lib/song/server/song.service.js";
import { fakeId } from "#lib/testing/ids.js";

describe("song tools", () => {
  test("creates a song with a m:ss duration and changes only the given fields", async ({ db }) => {
    const title = faker.music.songName();
    const created = await callAs(db, ["booking"], "create_song", { title, duration: "3:45" });
    assert(created.ok);
    const id = createdId(songIdSchema, created.data);
    const notes = faker.lorem.sentence();

    await callAs(db, ["booking"], "update_song", { id, notes });

    expect(await getSong(db, id)).toStrictEqual({ id, title, durationSec: 225, notes });
  });

  test("refuses a song without a valid duration", async ({ db }) => {
    const created = await callAs(db, ["booking"], "create_song", {
      title: faker.music.songName(),
      duration: "soon",
    });

    assert(!created.ok);

    expect(created.error).toContain("duration");
  });

  test("keeps a song unchanged when a change is invalid", async ({ db }) => {
    const hit = buildSongInput();
    const id = await createSong(db, hit);

    const updated = await callAs(db, ["booking"], "update_song", { id, duration: "soon" });

    expect(updated.ok).toBe(false);
    expect(await getSong(db, id)).toStrictEqual({ id, ...hit });
  });

  test("refuses to change an unknown song", async ({ db }) => {
    const updated = await callAs(db, ["booking"], "update_song", {
      id: fakeId("song"),
      notes: faker.lorem.sentence(),
    });

    expect(updated).toStrictEqual({ ok: false, error: "Song not found." });
  });

  test("finds songs by part of the title with their duration", async ({ db }) => {
    const hit = buildSongInput({ title: "Mad Twice", durationSec: 200 });
    const id = await createSong(db, hit);
    await createSong(db, buildSongInput({ title: "Elsewhere" }));

    const found = await callAs(db, [], "find_songs", { query: "twice" });

    assert(found.ok);

    expect(found.data).toStrictEqual({
      total: 1,
      truncated: false,
      results: [{ id, title: hit.title, duration: "3:20", notes: hit.notes }],
    });
  });

  test("deletes a song and names it", async ({ db }) => {
    const hit = buildSongInput();
    const id = await createSong(db, hit);

    const deleted = await callAs(db, ["booking"], "delete_song", { id });

    assert(deleted.ok);

    expect(deleted.data).toStrictEqual({ deleted: { id, title: hit.title } });
    expect(await getSong(db, id)).toBeUndefined();
  });
});

describe("setlist tools", () => {
  test("replaces a setlist with songs and transitions in order", async ({ db, insertGig }) => {
    const { id: gigId } = await insertGig();
    const hit = buildSongInput();
    const songId = await createSong(db, hit);
    const text = faker.lorem.words(3);

    const saved = await callAs(db, ["booking"], "set_setlist", {
      gigId,
      entries: [{ transition: text }, { songId }],
    });

    assert(saved.ok);

    expect(await getSetlist(db, gigId)).toStrictEqual([
      { kind: "transition", text },
      { kind: "song", songId, title: hit.title, durationSec: hit.durationSec },
    ]);
  });

  test("plays the same song twice", async ({ db, insertGig }) => {
    const { id: gigId } = await insertGig();
    const hit = buildSongInput();
    const songId = await createSong(db, hit);

    await callAs(db, ["booking"], "set_setlist", { gigId, entries: [{ songId }, { songId }] });

    const entry = { kind: "song", songId, title: hit.title, durationSec: hit.durationSec };

    expect(await getSetlist(db, gigId)).toStrictEqual([entry, entry]);
  });

  test("refuses a blank transition", async ({ db, insertGig }) => {
    const { id: gigId } = await insertGig();

    const saved = await callAs(db, ["booking"], "set_setlist", {
      gigId,
      entries: [{ transition: "   " }],
    });

    expect(saved.ok).toBe(false);
  });

  test("refuses a setlist with an unknown song", async ({ db, insertGig }) => {
    const { id: gigId } = await insertGig();
    const known = await createSong(db, buildSongInput());
    await updateSetlist(db, gigId, { entries: [{ kind: "song", songId: known }] });

    const saved = await callAs(db, ["booking"], "set_setlist", {
      gigId,
      entries: [{ songId: fakeId("song") }],
    });

    assert(!saved.ok);

    expect(saved.error).toContain("find_songs");
    expect(await getSetlist(db, gigId)).toHaveLength(1);
  });

  test("refuses a setlist for an unknown gig", async ({ db }) => {
    const gigId = fakeId("gig");

    const outcomes = [
      await callAs(db, ["booking"], "set_setlist", { gigId, entries: [] }),
      await callAs(db, ["booking"], "set_setlist", {
        gigId,
        entries: [{ songId: fakeId("song") }],
      }),
      await callAs(db, [], "get_setlist", { gigId }),
    ];

    const notFound = { ok: false, error: "Gig not found." };

    expect(outcomes).toStrictEqual([notFound, notFound, notFound]);
  });

  test("shows a gig's setlist with numbers and the total duration", async ({ db, insertGig }) => {
    const { id: gigId } = await insertGig();
    const first = buildSongInput({ durationSec: 180 });
    const second = buildSongInput({ durationSec: 245 });
    const firstId = await createSong(db, first);
    const secondId = await createSong(db, second);
    const text = faker.lorem.words(2);
    await updateSetlist(db, gigId, {
      entries: [
        { kind: "song", songId: firstId },
        { kind: "transition", text },
        { kind: "song", songId: secondId },
      ],
    });

    const shown = await callAs(db, [], "get_setlist", { gigId });

    assert(shown.ok);

    expect(shown.data).toStrictEqual({
      gigId,
      duration: "7:05",
      entries: [
        { number: 1, songId: firstId, title: first.title, duration: "3:00" },
        { transition: text },
        { number: 2, songId: secondId, title: second.title, duration: "4:05" },
      ],
    });
  });

  test("changes no song or setlist without the edit right", async ({ db, insertGig }) => {
    const { id: gigId } = await insertGig();
    const hit = buildSongInput();
    const songId = await createSong(db, hit);
    await updateSetlist(db, gigId, { entries: [{ kind: "song", songId }] });

    const refusals = [
      await callAs(db, [], "create_song", { title: faker.music.songName(), duration: "3:00" }),
      await callAs(db, [], "update_song", { id: songId, title: faker.music.songName() }),
      await callAs(db, ["logistics"], "set_setlist", { gigId, entries: [] }),
    ];

    expect(refusals.map((outcome) => outcome.ok)).toStrictEqual([false, false, false]);
    expect(await getSong(db, songId)).toStrictEqual({ id: songId, ...hit });
    expect(await getSetlist(db, gigId)).toHaveLength(1);
  });
});
