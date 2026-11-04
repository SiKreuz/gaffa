import type { TimetableKind } from "#lib/enums.js";
import type { GigAccommodation, GigHospitality } from "#lib/hospitality/hospitality.types.js";

export function timesOf<T extends { start: string }>(timetable: T[]): T[] {
  return timetable.filter((entry) => entry.start);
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

export function hasAccommodation(
  accommodation: Pick<GigAccommodation, "accommodationType">,
): boolean {
  return accommodation.accommodationType !== null;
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

export function nextUp<T extends { start: string }>(
  timetable: T[],
  now: string,
): { entry: T; minutes: number } | undefined {
  const entry = timesOf(timetable)
    .toSorted((a, b) => a.start.localeCompare(b.start))
    .find((row) => row.start > now);
  return entry && { entry, minutes: minutesOf(entry.start) - minutesOf(now) };
}
