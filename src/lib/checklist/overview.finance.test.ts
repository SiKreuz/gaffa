import { describe, expect, test } from "vitest";

import { buildOpenTask } from "#lib/testing/checklistFixtures.js";
import {
  buildTodoTask,
  buildSettleGigTask,
  buildSettleTourTask,
} from "#lib/testing/financeFixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { isFinanceTask, mergedTasks, taskBuckets, tasksByGig } from "./overview";

describe("finance tasks among the others", () => {
  const club = { id: fakeId("gig"), title: "Club", date: "2026-11-20", city: null };
  const checklist = [buildOpenTask({ gig: club, dueDate: "2026-11-25", level: "overdue" })];
  const settleGig = buildSettleGigTask(club);
  const settleTour = buildSettleTourTask();
  const todo = buildTodoTask();

  test("sorts them in after tasks with a due date", () => {
    const tasks = mergedTasks(checklist, [], [todo, settleGig, settleTour]);

    expect(tasks.map((task) => task.id)).toStrictEqual([
      checklist[0]?.id,
      todo.id,
      settleTour.id,
      settleGig.id,
    ]);
  });

  test("buckets them and groups only those with a gig", () => {
    const tasks = mergedTasks(checklist, [], [settleGig, settleTour, todo]);

    const buckets = taskBuckets(tasks);
    const groups = tasksByGig(tasks);

    expect(buckets.soon.map((task) => task.id)).toStrictEqual([
      settleTour.id,
      todo.id,
      settleGig.id,
    ]);
    expect(groups.map((group) => group.tasks.map((task) => task.id))).toStrictEqual([
      [checklist[0]?.id, settleGig.id],
    ]);
  });

  test("tells finance tasks apart", () => {
    const kinds = [settleGig, ...checklist].map((task) => isFinanceTask(task));

    expect(kinds).toStrictEqual([true, false]);
  });
});
