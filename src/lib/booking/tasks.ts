import { urgency } from "#lib/checklist/checklist.js";
import { lastDay } from "#lib/gig/status.js";

import { counterpart } from "./booking";
import { bookingTaskSchema } from "./booking.types";
import type { BookingOption, BookingTask } from "./booking.types";
import { followUpDue } from "./options";

function taskOf(option: BookingOption, kind: BookingTask["kind"], today: string): BookingTask {
  const dueDate = kind === "followUp" ? option.followUpOn : null;
  return bookingTaskSchema.parse({
    id: `${kind}:${option.id}`,
    kind,
    venue: counterpart(option).name,
    dueDate,
    level: urgency(dueDate, today) ?? "soon",
    gig: {
      id: option.id,
      title: option.title,
      date: option.date,
      city: option.venue?.city ?? null,
    },
  });
}

function taskKind(option: BookingOption, today: string): BookingTask["kind"] | null {
  if (option.status === "requested" && followUpDue(option, today)) {
    return "followUp";
  }
  const withdrawn = option.status === "declined" && option.outcome === "withdrawn";
  return withdrawn && !option.venueTold && lastDay(option) >= today ? "tellVenue" : null;
}

export function bookingTasks(options: readonly BookingOption[], today: string): BookingTask[] {
  return options.flatMap((option) => {
    const kind = taskKind(option, today);
    return kind === null ? [] : [taskOf(option, kind, today)];
  });
}
