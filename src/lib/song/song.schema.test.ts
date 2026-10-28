import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { setlistInputSchema, songInputSchema } from "./song.schema";

describe("songInputSchema", () => {
  test("parses a song with its duration in minutes and seconds", () => {
    const result = parseForm(songInputSchema, formData({ title: " Intro ", duration: "3:45" }));

    expect(result).toStrictEqual({
      success: true,
      data: { title: "Intro", durationSec: 225, notes: "" },
    });
  });

  test("requires a valid song duration", () => {
    const result = parseForm(songInputSchema, formData({ title: "Intro", duration: "3:99" }));

    expect(result).toMatchObject({
      success: false,
      errors: { duration: "Dauer als m:ss angeben" },
    });
  });
});

describe("setlistInputSchema", () => {
  test("parses a setlist from JSON", () => {
    const result = parseForm(
      setlistInputSchema,
      formData({ songs: '[{"songId":"a"},{"songId":"b"}]' }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { songs: [{ songId: "a" }, { songId: "b" }] },
    });
  });

  test("rejects an entry without a song", () => {
    const result = parseForm(setlistInputSchema, formData({ songs: '[{"songId":""}]' }));

    expect(result.success).toBe(false);
  });
});
