import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { addChecklistItem, updateChecklist } from "#lib/checklist/server/gigChecklist.service.js";
import { test } from "#lib/server/testing.js";

import { countOverdueGigTasks, listGigs, listGigsWithTasks } from "./gigOverview.service";

const settings = { bandSize: 4, petrolPrice: 1.8, dieselPrice: 1.7 };
const today = "2026-10-28";
const userId = faker.string.uuid();

describe("gig tasks", () => {
  test("adds task counts and the due tasks for editors", async ({ db, insertGig }) => {
    const { id, title } = await insertGig({ date: "2026-11-07", status: "confirmed" });
    await updateChecklist(db, id, { items: [] });
    const overdue = faker.lorem.words();
    await addChecklistItem(db, id, { label: overdue, dueOffsetDays: -14 });
    await addChecklistItem(db, id, { label: faker.lorem.words(), dueOffsetDays: 30 });

    const { gigs, due } = await listGigsWithTasks(db, settings, userId, today);

    expect(gigs[0]?.tasks).toStrictEqual({
      open: 2,
      done: 0,
      total: 2,
      level: "overdue",
      next: { label: overdue, dueDate: "2026-10-24" },
    });
    expect(due).toMatchObject({
      overdue: 1,
      soon: 0,
      later: 1,
      groups: [{ gigId: id, title, date: "2026-11-07", items: [{ label: overdue }] }],
    });
  });

  test("counts the overdue tasks", async ({ db, insertGig }) => {
    const { id } = await insertGig({ date: "2026-11-07", status: "option" });
    await updateChecklist(db, id, { items: [] });
    await addChecklistItem(db, id, { label: faker.lorem.words(), dueOffsetDays: -14 });
    await addChecklistItem(db, id, { label: faker.lorem.words(), dueOffsetDays: -20 });

    const count = await countOverdueGigTasks(db, today);

    expect(count).toBe(2);
  });

  test("leaves the tasks out of the plain list", async ({ db, insertGig }) => {
    await insertGig({ status: "confirmed" });

    const [gig] = await listGigs(db, settings, userId);

    expect(gig?.tasks).toBeNull();
  });
});
