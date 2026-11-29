import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { updateChecklistTemplate } from "#lib/checklist/server/checklist.service.js";
import { addChecklistItem } from "#lib/checklist/server/gigChecklist.service.js";
import { test } from "#lib/server/testing.js";
import { updateSetlist } from "#lib/song/server/song.service.js";
import { fakeId } from "#lib/testing/ids.js";

import {
  countOverdueGigTasks,
  listGigs,
  listGigsWithTasks,
  listOpenTasks,
} from "./gigOverview.service";

const settings = { petrolPrice: 1.8, dieselPrice: 1.7 };
const today = "2026-10-28";
const userId = fakeId("user");

describe("gig tasks", () => {
  test("adds task counts and the due tasks for editors", async ({ db, insertGig }) => {
    await updateChecklistTemplate(db, { items: [] });
    const { id, title } = await insertGig({ date: "2026-11-07", status: "confirmed" });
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
    expect(due).toStrictEqual({
      overdue: 1,
      soon: 0,
      next: { label: overdue, gigTitle: title, dueDate: "2026-10-24" },
    });
  });

  test("counts the overdue tasks", async ({ db, insertGig }) => {
    await updateChecklistTemplate(db, { items: [] });
    const { id } = await insertGig({ date: "2026-11-07", status: "confirmed" });
    await addChecklistItem(db, id, { label: faker.lorem.words(), dueOffsetDays: -14 });
    await addChecklistItem(db, id, { label: faker.lorem.words(), dueOffsetDays: -20 });

    const count = await countOverdueGigTasks(db, today);

    expect(count).toBe(2);
  });

  test("lists the open tasks of all counted gigs", async ({ db, insertGig }) => {
    await updateChecklistTemplate(db, { items: [] });
    const { id, title } = await insertGig({ date: "2026-11-07", status: "confirmed" });
    await insertGig({ date: "2026-11-08", status: "pending" });
    const later = faker.lorem.words();
    await addChecklistItem(db, id, { label: later, dueOffsetDays: 30 });

    const tasks = await listOpenTasks(db, today);

    expect(tasks).toMatchObject([
      {
        label: later,
        level: "later",
        dueDate: "2026-12-07",
        gig: { id, title, date: "2026-11-07" },
      },
    ]);
  });

  test.for([
    { venue: "with a city", city: "Wien", expected: "Wien" },
    { venue: "with no city", city: "", expected: null },
  ])(
    "names the venue city of each task's gig $venue",
    async ({ city, expected }, { db, insertGig, insertVenue }) => {
      await updateChecklistTemplate(db, { items: [] });
      const venue = await insertVenue({ city });
      const { id } = await insertGig({ status: "confirmed", venueId: venue.id });
      await addChecklistItem(db, id, { label: faker.lorem.words(), dueOffsetDays: -7 });

      const [task] = await listOpenTasks(db, today);

      expect(task?.gig.city).toBe(expected);
    },
  );

  test("leaves the city empty for a gig without a venue", async ({ db, insertGig }) => {
    await updateChecklistTemplate(db, { items: [] });
    const { id } = await insertGig({ status: "confirmed", venueId: null });
    await addChecklistItem(db, id, { label: faker.lorem.words(), dueOffsetDays: -7 });

    const [task] = await listOpenTasks(db, today);

    expect(task?.gig.city).toBeNull();
  });

  test("keeps the setlist task open for a setlist of transitions only", async ({
    db,
    insertGig,
  }) => {
    const label = faker.lorem.words();
    await updateChecklistTemplate(db, {
      items: [{ label, dueOffsetDays: -7, check: "setlist" }],
    });
    const { id } = await insertGig({ date: "2026-11-07", status: "confirmed" });
    await updateSetlist(db, id, { entries: [{ kind: "transition", text: faker.lorem.words() }] });

    const tasks = await listOpenTasks(db, today);

    expect(tasks.map((task) => task.label)).toStrictEqual([label]);
  });

  test("leaves the tasks out of the plain list", async ({ db, insertGig }) => {
    await insertGig({ status: "confirmed" });

    const [gig] = await listGigs(db, settings, userId);

    expect(gig?.tasks).toBeNull();
  });
});
