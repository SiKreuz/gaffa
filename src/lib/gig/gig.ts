import type { TimetableEntryInput } from "./gig.schema";

export const defaultTimetable: TimetableEntryInput[] = [
  { kind: "getin", start: "", end: "", label: "", fixed: true },
  { kind: "soundcheck", start: "", end: "", label: "", fixed: false },
  { kind: "einlass", start: "", end: "", label: "", fixed: false },
  { kind: "show", start: "", end: "", label: "", fixed: false },
];
