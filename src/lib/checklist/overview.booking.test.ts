import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { buildBookingTask } from "#lib/testing/bookingFixtures.js";
import { buildOpenTask } from "#lib/testing/checklistFixtures.js";

import { mergedTasks, taskBuckets, tasksByGig } from "./overview";

describe("mergedTasks", () => {
  const club = { id: faker.string.uuid(), title: "Club", date: "2026-12-01", city: null };
  const checklist = [
    buildOpenTask({ gig: club, dueDate: "2026-10-20", level: "overdue" }),
    buildOpenTask({ gig: club, dueDate: null, level: "later" }),
  ];
  const followUp = buildBookingTask({ dueDate: "2026-10-25", level: "overdue" });
  const tellVenue = buildBookingTask({
    kind: "tellVenue",
    dueDate: null,
    level: "soon",
    gig: { id: faker.string.uuid(), title: "Halle", date: "2027-01-10", city: null },
  });

  test("sorts the booking tasks in with the checklist by due date", () => {
    const tasks = mergedTasks(checklist, [tellVenue, followUp]);

    expect(tasks.map((task) => task.id)).toStrictEqual([
      checklist[0]?.id,
      followUp.id,
      checklist[1]?.id,
      tellVenue.id,
    ]);
  });

  test("buckets and groups booking tasks like checklist tasks", () => {
    const tasks = mergedTasks(checklist, [followUp, tellVenue]);

    const buckets = taskBuckets(tasks);
    const groups = tasksByGig(tasks);

    expect(buckets.overdue.map((task) => task.id)).toStrictEqual([checklist[0]?.id, followUp.id]);
    expect(buckets.soon.map((task) => task.id)).toStrictEqual([tellVenue.id]);
    expect(groups.map((group) => group.gig.id)).toStrictEqual(
      [club, followUp.gig, tellVenue.gig]
        .toSorted((a, b) => a.date.localeCompare(b.date))
        .map(({ id }) => id),
    );
  });
});
