import { describe, expect } from "vitest";

import type { RehearsalId } from "#lib/ids.js";
import { toDay } from "#lib/server/clock.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { deleteUser } from "#lib/user/server/leaving.service.js";

import { cancelRehearsal, listRehearsals } from "./rehearsal.service";
import { answerAllOpen, answerRehearsal } from "./rehearsalRsvp.service";

const today = "2026-11-14";
const day = toDay(today);

async function rsvpsOf(db: Parameters<typeof listRehearsals>[0], id: RehearsalId) {
  const rehearsals = await listRehearsals(db);
  return rehearsals.find((rehearsal) => rehearsal.id === id)?.rsvps;
}

describe("rehearsal rsvp service", () => {
  test("stores and replaces a member's answer", async ({ db, insertRehearsal, insertUser }) => {
    const { id } = await insertRehearsal();
    const user = await insertUser();

    const found = await answerRehearsal(db, { rehearsalId: id, userId: user.id, answer: "yes" });
    await answerRehearsal(db, { rehearsalId: id, userId: user.id, answer: "no" });
    const rsvps = await rsvpsOf(db, id);

    expect(found).toBe(true);
    expect(rsvps).toStrictEqual([{ userId: user.id, answer: "no" }]);
  });

  test("returns false for an unknown rehearsal", async ({ db, insertUser }) => {
    const user = await insertUser();

    const found = await answerRehearsal(db, {
      rehearsalId: fakeId("rehearsal"),
      userId: user.id,
      answer: "yes",
    });

    expect(found).toBe(false);
  });

  test("returns false for a cancelled rehearsal and stores nothing", async ({
    db,
    insertRehearsal,
    insertUser,
  }) => {
    const { id } = await insertRehearsal();
    const user = await insertUser();
    await cancelRehearsal(db, id);

    const found = await answerRehearsal(db, { rehearsalId: id, userId: user.id, answer: "yes" });
    const rsvps = await rsvpsOf(db, id);

    expect(found).toBe(false);
    expect(rsvps).toStrictEqual([]);
  });

  test("answers nothing when no rehearsal is open", async ({ db, insertUser }) => {
    const user = await insertUser();

    const count = await answerAllOpen(db, { userId: user.id, answer: "yes", today: day });

    expect(count).toBe(0);
  });

  test("leaves out answers of deleted users", async ({ db, insertRehearsal, insertUser }) => {
    const { id } = await insertRehearsal();
    const admin = await insertUser();
    const user = await insertUser();
    await answerRehearsal(db, { rehearsalId: id, userId: user.id, answer: "yes" });

    await deleteUser(db, admin.id, user.id);
    const rsvps = await rsvpsOf(db, id);

    expect(rsvps).toStrictEqual([]);
  });

  test("answers only upcoming, open rehearsals of the member", async ({
    db,
    insertRehearsal,
    insertUser,
  }) => {
    const user = await insertUser();
    const other = await insertUser();
    const open = await insertRehearsal({ date: today });
    const answered = await insertRehearsal({ date: "2026-11-20" });
    const answeredByOther = await insertRehearsal({ date: "2026-11-21" });
    const past = await insertRehearsal({ date: "2026-11-13" });
    const cancelled = await insertRehearsal({ date: "2026-11-22" });
    await answerRehearsal(db, { rehearsalId: answered.id, userId: user.id, answer: "no" });
    await answerRehearsal(db, { rehearsalId: answeredByOther.id, userId: other.id, answer: "no" });
    await cancelRehearsal(db, cancelled.id);

    const count = await answerAllOpen(db, { userId: user.id, answer: "yes", today: day });
    const answers = await Promise.all(
      [open, answered, answeredByOther, past, cancelled].map(
        async ({ id }) => (await rsvpsOf(db, id))?.find((rsvp) => rsvp.userId === user.id)?.answer,
      ),
    );

    expect(count).toBe(2);
    expect(answers).toStrictEqual(["yes", "no", "yes", undefined, undefined]);
  });

  test("answers a rehearsal over several days until its last day", async ({
    db,
    insertRehearsal,
    insertUser,
  }) => {
    const user = await insertUser();
    const running = await insertRehearsal({ date: "2026-11-12", endDate: today });

    const count = await answerAllOpen(db, { userId: user.id, answer: "yes", today: day });
    const answer = (await rsvpsOf(db, running.id))?.find((rsvp) => rsvp.userId === user.id)?.answer;

    expect(count).toBe(1);
    expect(answer).toBe("yes");
  });

  test("leaves a rehearsal added later open", async ({ db, insertRehearsal, insertUser }) => {
    const user = await insertUser();
    await insertRehearsal({ date: "2026-11-20" });
    await answerAllOpen(db, { userId: user.id, answer: "no", today: day });

    const { id } = await insertRehearsal({ date: "2026-11-27" });
    const rsvps = await rsvpsOf(db, id);

    expect(rsvps).toStrictEqual([]);
  });
});
