import { describe, expect, test } from "vitest";

import type { SongId } from "#lib/ids.js";
import { fakeId } from "#lib/testing/ids.js";
import { buildSetlistEntry, buildSong } from "#lib/testing/songFixtures.js";

import {
  formatSongDuration,
  hasTransitions,
  overrun,
  parseSongDuration,
  repertoireDuration,
  repertoireMatching,
  setlistDuration,
  setlistLayout,
  slotOf,
  slotShare,
  songCount,
  songIdsIn,
  songNumbers,
  songsMatching,
} from "./song";

const entry = (kind: string, start: string, end: string) => ({ kind, start, end });
const song = (songId: SongId) => ({ kind: "song" as const, songId });
const [a, b, gone] = [fakeId("song"), fakeId("song"), fakeId("song")];
const transition = (text: string) => ({ kind: "transition" as const, text });

describe("song", () => {
  test("parses song durations as minutes and seconds", () => {
    expect(parseSongDuration("3:45")).toBe(225);
    expect(parseSongDuration(" 12:05 ")).toBe(725);
    expect(parseSongDuration("4")).toBe(240);
  });

  test.for([
    ["3,45", 225],
    ["3.45", 225],
  ] as const)(
    "reads %s with a phone keypad separator as minutes and seconds",
    ([value, seconds]) => {
      const parsed = parseSongDuration(value);

      expect(parsed).toBe(seconds);
    },
  );

  test("rejects malformed durations", () => {
    expect(parseSongDuration("")).toBeNull();
    expect(parseSongDuration("3:75")).toBeNull();
    expect(parseSongDuration("abc")).toBeNull();
    expect(parseSongDuration("0:00")).toBeNull();
  });

  test("formats durations as minutes and seconds", () => {
    expect(formatSongDuration(225)).toBe("3:45");
    expect(formatSongDuration(60)).toBe("1:00");
    expect(formatSongDuration(3725)).toBe("62:05");
  });

  test("takes the slot in seconds from the playtime of all shows", () => {
    expect(
      slotOf({
        timetable: [
          entry("getin", "17:00", "18:00"),
          entry("show", "21:00", "21:45"),
          entry("show", "23:30", "00:15"),
        ],
      }),
    ).toBe(5400);
    expect(slotOf({ timetable: [entry("show", "21:00", "")] })).toBeNull();
  });

  test("reports only a positive overrun", () => {
    expect(overrun(3000, 2700)).toBe(300);
    expect(overrun(2700, 2700)).toBeNull();
    expect(overrun(2000, 2700)).toBeNull();
    expect(overrun(3000, null)).toBeNull();
  });
});

describe("setlistDuration", () => {
  const songs = [
    { id: a, durationSec: 200 },
    { id: b, durationSec: 185 },
  ];

  test.for([
    { name: "is zero for an empty setlist", rows: [], expected: 0 },
    { name: "adds up every song", rows: [a, b], expected: 385 },
    { name: "counts a song played twice twice", rows: [a, a], expected: 400 },
    { name: "counts an unknown song as zero", rows: [a, gone], expected: 200 },
  ])("$name", ({ rows, expected }) => {
    const total = setlistDuration(
      rows.map((songId) => song(songId)),
      songs,
    );

    expect(total).toBe(expected);
  });

  test("ignores transitions", () => {
    const total = setlistDuration([song(a), transition("segue"), song(b)], songs);

    expect(total).toBe(385);
  });
});

describe("hasTransitions", () => {
  test.for([
    { name: "is false for an empty setlist", entries: [], expected: false },
    { name: "is false for songs only", entries: [song(a), song(b)], expected: false },
    { name: "is true with one transition", entries: [song(a), transition("x")], expected: true },
  ])("$name", ({ entries, expected }) => {
    const result = hasTransitions(entries);

    expect(result).toBe(expected);
  });
});

describe("songCount", () => {
  test.for([
    { name: "is 0 for an empty setlist", entries: [], expected: 0 },
    { name: "counts repeated songs", entries: [song(a), song(a)], expected: 2 },
    { name: "skips transitions", entries: [transition("x"), song(a)], expected: 1 },
  ])("$name", ({ entries, expected }) => {
    const result = songCount(entries);

    expect(result).toBe(expected);
  });
});

describe("setlistLayout", () => {
  const opener = buildSetlistEntry(buildSong());
  const middle = buildSetlistEntry(buildSong());
  const closer = buildSetlistEntry(buildSong());

  test("numbers the songs and puts each transition into the gap after the song before it", () => {
    const layout = setlistLayout([opener, transition("segue"), middle, closer]);

    expect(layout).toStrictEqual({
      opening: [],
      songs: [
        { number: 1, song: opener, after: ["segue"] },
        { number: 2, song: middle, after: [] },
        { number: 3, song: closer, after: [] },
      ],
    });
  });

  test("keeps consecutive transitions together in one gap", () => {
    const layout = setlistLayout([opener, transition("talk"), transition("tune"), middle]);

    expect(layout.songs[0]?.after).toStrictEqual(["talk", "tune"]);
  });

  test("collects transitions before the first song as the opening", () => {
    const layout = setlistLayout([transition("intro tape"), opener]);

    expect(layout).toStrictEqual({
      opening: ["intro tape"],
      songs: [{ number: 1, song: opener, after: [] }],
    });
  });
});

describe("slotShare", () => {
  test.for([
    { name: "is the played part of the slot", total: 1350, slot: 2700, expected: 0.5 },
    { name: "is zero for an empty setlist", total: 0, slot: 2700, expected: 0 },
    { name: "caps at a full slot", total: 3000, slot: 2700, expected: 1 },
    { name: "is null without a slot", total: 1350, slot: null, expected: null },
    { name: "is null for an empty slot", total: 1350, slot: 0, expected: null },
  ])("$name", ({ total, slot, expected }) => {
    const share = slotShare(total, slot);

    expect(share).toBe(expected);
  });
});

describe("songsMatching", () => {
  const songs = [
    { id: "a", title: "Neon Lights" },
    { id: "b", title: "Sommer in Beton" },
  ];

  test.for([
    { name: "keeps every song for an empty query", query: "  ", expected: ["a", "b"] },
    { name: "matches ignoring case", query: "NEON", expected: ["a"] },
    { name: "matches inside the title", query: " in be ", expected: ["b"] },
    { name: "finds nothing for an unknown title", query: "xyz", expected: [] },
  ])("$name", ({ query, expected }) => {
    const matches = songsMatching(songs, query);

    expect(matches.map(({ id }) => id)).toStrictEqual(expected);
  });
});

describe("repertoireMatching", () => {
  const songs = [
    buildSong({ title: "Neon Lights", notes: "" }),
    buildSong({ title: "Sommer in Beton", notes: "Drop D, Zugabe" }),
  ];

  test.for([
    { name: "keeps every song for an empty query", query: "  ", expected: [0, 1] },
    { name: "matches the title ignoring case", query: "NEON", expected: [0] },
    { name: "matches the note", query: "zugabe", expected: [1] },
    { name: "finds nothing for unknown text", query: "xyz", expected: [] },
  ])("$name", ({ query, expected }) => {
    const matches = repertoireMatching(songs, query);

    expect(matches).toStrictEqual(expected.map((index) => songs[index]));
  });
});

describe("repertoireDuration", () => {
  test("adds up the durations of all songs", () => {
    const songs = [buildSong({ durationSec: 225 }), buildSong({ durationSec: 190 })];

    const total = repertoireDuration(songs);

    expect(total).toBe(415);
  });

  test("is zero without songs", () => {
    expect(repertoireDuration([])).toBe(0);
  });
});

describe("songIdsIn", () => {
  test("collects the songs of a setlist and skips transitions", () => {
    const ids = songIdsIn([song(a), transition("x"), song(b), song(a)]);

    expect([...ids]).toStrictEqual([a, b]);
  });
});

describe("songNumbers", () => {
  test("numbers the songs and leaves transitions without a number", () => {
    const numbers = songNumbers([transition("intro"), song(a), transition("x"), song(b)]);

    expect(numbers).toStrictEqual([null, 1, null, 2]);
  });
});
