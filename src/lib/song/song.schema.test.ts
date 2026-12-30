import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";
import { fakeId } from "#lib/testing/ids.js";

import { setlistInputSchema, songInputSchema } from "./song.schema";

describe("songInputSchema", () => {
  test("parses a song with its duration in minutes and seconds", () => {
    const title = faker.music.songName();

    const result = parseForm(songInputSchema, formData({ title: ` ${title} `, duration: "3:45" }));

    expect(result).toStrictEqual({
      success: true,
      data: { title, durationSec: 225, notes: "" },
    });
  });

  test("requires a valid song duration", () => {
    const result = parseForm(
      songInputSchema,
      formData({ title: faker.music.songName(), duration: "3:99" }),
    );

    expect(result).toMatchObject({
      success: false,
      errors: { duration: "durationFormat" },
    });
  });

  test("takes a song of 99:59 at most", () => {
    const title = faker.music.songName();

    const longest = parseForm(songInputSchema, formData({ title, duration: "99:59" }));
    const tooLong = parseForm(songInputSchema, formData({ title, duration: "100" }));
    const absurd = parseForm(songInputSchema, formData({ title, duration: "9".repeat(15) }));

    expect(longest).toMatchObject({ success: true, data: { durationSec: 5999 } });
    expect(tooLong).toMatchObject({ success: false, errors: { duration: "durationTooLong" } });
    expect(absurd).toMatchObject({ success: false, errors: { duration: "durationTooLong" } });
  });
});

describe("setlistInputSchema", () => {
  const [a, b] = [fakeId("song"), fakeId("song")];

  test("parses songs and trimmed transitions from JSON in order", () => {
    const entries = JSON.stringify([
      { kind: "song", songId: a },
      { kind: "transition", text: "  straight into  " },
      { kind: "song", songId: b },
    ]);

    const result = parseForm(setlistInputSchema, formData({ entries }));

    expect(result).toStrictEqual({
      success: true,
      data: {
        entries: [
          { kind: "song", songId: a },
          { kind: "transition", text: "straight into" },
          { kind: "song", songId: b },
        ],
      },
    });
  });

  test("drops empty transitions", () => {
    const entries = JSON.stringify([
      { kind: "transition", text: "   " },
      { kind: "song", songId: a },
    ]);

    const result = parseForm(setlistInputSchema, formData({ entries }));

    expect(result).toStrictEqual({
      success: true,
      data: { entries: [{ kind: "song", songId: a }] },
    });
  });

  test("rejects a song entry without a song", () => {
    const entries = JSON.stringify([{ kind: "song", songId: "" }]);

    const result = parseForm(setlistInputSchema, formData({ entries }));

    expect(result.success).toBe(false);
  });
});
