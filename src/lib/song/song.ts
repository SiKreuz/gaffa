import { playtime } from "#lib/gig/daysheet.js";
import type { SongId } from "#lib/ids.js";

import type { SetlistEntry, SetlistSong, Song } from "./song.types";

export function parseSongDuration(value: string): number | null {
  const groups = /^(?<minutes>\d+)(?:[:.,](?<seconds>[0-5]\d))?$/u.exec(value.trim())?.groups;
  if (!groups) {
    return null;
  }
  const seconds = Number(groups.minutes) * 60 + Number(groups.seconds ?? 0);
  return seconds > 0 ? seconds : null;
}

export function formatSongDuration(seconds: number): string {
  const rest = seconds % 60;
  return `${Math.floor(seconds / 60)}:${String(rest).padStart(2, "0")}`;
}

export function slotOf(gig: Parameters<typeof playtime>[0]): number | null {
  const minutes = playtime(gig);
  return minutes === null ? null : minutes * 60;
}

export function overrun(total: number, slot: number | null): number | null {
  return slot !== null && total > slot ? total - slot : null;
}

export function slotShare(total: number, slot: number | null): number | null {
  return slot === null || slot <= 0 ? null : Math.min(total / slot, 1);
}

export function songsMatching<T extends { title: string }>(
  songs: readonly T[],
  query: string,
): T[] {
  const needle = query.trim().toLocaleLowerCase();
  return songs.filter((song) => song.title.toLocaleLowerCase().includes(needle));
}

export function repertoireMatching(songs: readonly Song[], query: string): Song[] {
  const needle = query.trim().toLocaleLowerCase();
  return songs.filter(
    (song) =>
      song.title.toLocaleLowerCase().includes(needle) ||
      song.notes.toLocaleLowerCase().includes(needle),
  );
}

export function repertoireDuration(songs: readonly { durationSec: number }[]): number {
  return songs.reduce((sum, song) => sum + song.durationSec, 0);
}

export function songIdsIn(rows: readonly SetlistItem[]): Set<SongId> {
  return new Set(rows.flatMap((row) => (row.kind === "song" ? [row.songId] : [])));
}

type SetlistItem = { kind: "song"; songId: SongId } | { kind: "transition" };

export function songNumbers(rows: readonly SetlistItem[]): (number | null)[] {
  let count = 0;
  return rows.map((row) => (row.kind === "song" ? ++count : null));
}

export type SetlistLayout = {
  opening: string[];
  songs: { number: number; song: SetlistSong; after: string[] }[];
};

export function setlistDuration(
  rows: readonly SetlistItem[],
  songs: readonly { id: SongId; durationSec: number }[],
): number {
  const durations = new Map(songs.map((song) => [song.id, song.durationSec]));
  return rows.reduce(
    (sum, row) => sum + (row.kind === "song" ? (durations.get(row.songId) ?? 0) : 0),
    0,
  );
}

export function hasTransitions(rows: readonly SetlistItem[]): boolean {
  return rows.some((row) => row.kind === "transition");
}

export function songCount(rows: readonly SetlistItem[]): number {
  return rows.filter((row) => row.kind === "song").length;
}

export function setlistLayout(entries: readonly SetlistEntry[]): SetlistLayout {
  const layout: SetlistLayout = { opening: [], songs: [] };
  for (const entry of entries) {
    if (entry.kind === "song") {
      layout.songs.push({ number: layout.songs.length + 1, song: entry, after: [] });
    } else {
      (layout.songs.at(-1)?.after ?? layout.opening).push(entry.text);
    }
  }
  return layout;
}
