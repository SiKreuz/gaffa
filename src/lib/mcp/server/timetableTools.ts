import { z } from "zod";

import { timetableKinds } from "#lib/enums.js";
import { timetableInputSchema } from "#lib/gig/gig.schema.js";
import { updateTimetable } from "#lib/gig/server/gig.service.js";
import { gigIdSchema } from "#lib/ids.js";

import { formInput } from "./formInput";
import { done, refused, tool } from "./tool";

const timetableEntry = z.object({
  kind: z
    .enum(timetableKinds)
    .describe(
      "loadin, departure, getin, setup, soundcheck, doors, support, show, changeover, curfew, teardown or other",
    ),
  start: z.string().describe("HH:MM"),
  end: z.string().optional().describe("HH:MM, if it has an end"),
  label: z.string().optional().describe("Free text, e.g. who plays for kind support"),
  fixed: z.boolean().optional().describe("A time the venue set and that can't move"),
});

const setTimetable = tool({
  name: "set_timetable",
  description:
    "Replaces a gig's whole timetable (get-in, soundcheck, doors, show, …), stored sorted by start time (times before 06:00 count as after midnight); an empty list clears it.",
  action: "edit",
  input: z.object({ gigId: gigIdSchema, entries: z.array(timetableEntry).max(30) }),
  run: async ({ gigId, entries }, { db }) => {
    const rows = entries.map(({ kind, start, end = "", label = "", fixed = false }) => ({
      kind,
      start,
      end,
      label,
      fixed,
    }));
    const parsed = formInput(timetableInputSchema, { entries: rows });
    if (!parsed.ok) {
      return parsed;
    }
    return (await updateTimetable(db, gigId, parsed.data.entries))
      ? done({ gigId })
      : refused("Gig not found.");
  },
});

export const timetableTools = [setTimetable];
