import type { TimetableKind } from "#lib/enums.js";
import type { GigHospitality } from "#lib/hospitality/hospitality.types.js";

export function timesOf<T extends { start: string }>(timetable: readonly T[]): T[] {
  return timetable.filter((entry) => entry.start);
}

export function showStart(timetable: readonly { kind: TimetableKind; start: string }[]): string {
  return timesOf(timetable).find((entry) => entry.kind === "show")?.start ?? "";
}

const keyKinds: ReadonlySet<TimetableKind> = new Set(["getin", "show"]);

export function keyTimes<T extends { kind: TimetableKind; start: string }>(timetable: T[]): T[] {
  return timesOf(timetable).filter((entry) => keyKinds.has(entry.kind));
}

export function hasContacts(gig: { venue: unknown; contacts: unknown[] }): boolean {
  return Boolean(gig.venue) || gig.contacts.length > 0;
}

export function hasHospitality(hospitality: GigHospitality): boolean {
  const { catering, buyout, drinks, hospitalityNotes } = hospitality;
  return catering || buyout !== null || drinks !== "" || hospitalityNotes !== "";
}

const minutesOf = (time: string) => {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

export function playtime(gig: {
  timetable: { kind: string; start: string; end: string }[];
}): number | null {
  const slots = gig.timetable.filter(
    (entry) => entry.kind === "show" && entry.start !== "" && entry.end !== "",
  );
  if (slots.length === 0) {
    return null;
  }
  return slots.reduce((total, slot) => {
    const length = minutesOf(slot.end) - minutesOf(slot.start);
    return total + (length < 0 ? length + 24 * 60 : length);
  }, 0);
}

const gigDayStart = 6 * 60;

function gigDayMinutes(time: string): number {
  const minutes = minutesOf(time);
  return minutes < gigDayStart ? minutes + 24 * 60 : minutes;
}

export function inGigDayOrder<T extends { start: string }>(timetable: readonly T[]): T[] {
  return timesOf(timetable).toSorted((a, b) => gigDayMinutes(a.start) - gigDayMinutes(b.start));
}

export function inTimetableOrder<T extends { start: string }>(timetable: readonly T[]): T[] {
  return [...inGigDayOrder(timetable), ...timetable.filter((entry) => !entry.start)];
}

export function nextUp<T extends { start: string }>(
  timetable: T[],
  now: string,
): { entry: T; minutes: number } | undefined {
  const nowMinutes = minutesOf(now);
  const entry = inGigDayOrder(timetable).find((row) => gigDayMinutes(row.start) > nowMinutes);
  return entry && { entry, minutes: gigDayMinutes(entry.start) - nowMinutes };
}
