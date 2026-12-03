import { describe, expect } from "vitest";

import { addDays, todayIso } from "#lib/format.js";
import { actor, buildExpenseInput, putOnTour } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";

import { listFinanceTasks } from "./financeTasks.service";
import { addEntry } from "./ledger.service";
import { settle } from "./settle.service";

const today = todayIso();
const yesterday = addDays(today, -1);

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

    const tasks = await listFinanceTasks(db, today);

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
    await insertGig({ status: "confirmed", date: addDays(today, 3) });
    await putOnTour(db, [
      await insertGig({ status: "confirmed", date: yesterday }),
      await insertGig({ status: "confirmed", date: addDays(today, 2) }),
    ]);

    const tasks = await listFinanceTasks(db, today);

    expect(tasks).toStrictEqual([]);
  });
});
