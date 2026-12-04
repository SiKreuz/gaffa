import { describe, expect } from "vitest";

import { currentDay, dayText, toDay } from "#lib/server/clock.js";
import { actor, buildExpenseInput, putOnTour } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";

import { listFinanceTasks } from "./financeTasks.service";
import { addEntry } from "./ledger.service";
import { settle } from "./settle.service";

const today = dayText(currentDay());
const yesterday = toDay(today).add({ days: -1 }).toString();

describe("finance tasks", () => {
  test("asks to settle played gigs and tours and to work off the open receipts", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const alone = await insertGig({ status: "confirmed", date: yesterday });
    const toured = await insertGig({ status: "confirmed", date: yesterday });
    const tourId = await putOnTour(db, [toured]);
    const lena = await insertUser();
    const target = { gigId: alone.id, actor: actor(lena.id) };
    await addEntry(db, root, target, buildExpenseInput({ heldById: lena.id }));

    const tasks = await listFinanceTasks(db, toDay(today));

    expect(tasks.map((task) => task.id)).toStrictEqual([
      `settleGig:${alone.id}`,
      `settleTour:${tourId}`,
      "todo",
    ]);
  });

  test("leaves out settled gigs, offers, gigs ahead and running tours", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const settled = await insertGig({ status: "confirmed", date: yesterday });
    await settle(db, { gigId: settled.id }, { by: (await insertUser()).id, played: [] });
    await insertGig({ status: "pending", date: yesterday });
    await insertGig({ status: "confirmed", date: toDay(today).add({ days: 3 }).toString() });
    await putOnTour(db, [
      await insertGig({ status: "confirmed", date: yesterday }),
      await insertGig({ status: "confirmed", date: toDay(today).add({ days: 2 }).toString() }),
    ]);

    const tasks = await listFinanceTasks(db, toDay(today));

    expect(tasks).toStrictEqual([]);
  });
});
