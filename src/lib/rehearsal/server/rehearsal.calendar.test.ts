import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import { cancelRehearsal, deleteRehearsal, listCalendarRehearsals } from "./rehearsal.service";
import { answerRehearsal } from "./rehearsalRsvp.service";

describe("calendar rehearsals", () => {
  test("lists only rehearsals the member said yes to, with everyone's answers", async ({
    db,
    insertRehearsal,
    insertUser,
  }) => {
    const [user, other] = [await insertUser(), await insertUser()];
    const yes = await insertRehearsal();
    const no = await insertRehearsal();
    await insertRehearsal();
    await answerRehearsal(db, { rehearsalId: yes.id, userId: user.id, answer: "yes" });
    await answerRehearsal(db, { rehearsalId: yes.id, userId: other.id, answer: "no" });
    await answerRehearsal(db, { rehearsalId: no.id, userId: user.id, answer: "no" });

    const rehearsals = await listCalendarRehearsals(db, user.id);

    expect(rehearsals.map((rehearsal) => rehearsal.id)).toStrictEqual([yes.id]);
    expect(rehearsals[0]?.rsvps).toHaveLength(2);
  });

  test("keeps a cancelled rehearsal and drops a deleted one", async ({
    db,
    insertRehearsal,
    insertUser,
  }) => {
    const user = await insertUser();
    const cancelled = await insertRehearsal();
    const deleted = await insertRehearsal();
    for (const { id } of [cancelled, deleted]) {
      await answerRehearsal(db, { rehearsalId: id, userId: user.id, answer: "yes" });
    }
    await cancelRehearsal(db, cancelled.id);
    await deleteRehearsal(db, deleted.id);

    const rehearsals = await listCalendarRehearsals(db, user.id);

    expect(rehearsals.map(({ id, cancelled: isCancelled }) => ({ id, isCancelled }))).toStrictEqual(
      [{ id: cancelled.id, isCancelled: true }],
    );
  });
});
