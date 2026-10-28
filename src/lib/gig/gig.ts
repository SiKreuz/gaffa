import type { z } from "zod";

import type { techSchema } from "#lib/forms.js";

import type { TimetableEntryInput } from "./gig.schema";

type BacklineItemInput = z.output<typeof techSchema>["backline"][number];

export const defaultTimetable: TimetableEntryInput[] = [
  { kind: "getin", start: "", end: "", label: "", fixed: true },
  { kind: "soundcheck", start: "", end: "", label: "", fixed: false },
  { kind: "einlass", start: "", end: "", label: "", fixed: false },
  { kind: "show", start: "", end: "", label: "", fixed: false },
];

export const defaultBackline: BacklineItemInput[] = ["Drumset", "PA"].map((name) => ({
  name,
  provider: "unklar",
  note: "",
}));
