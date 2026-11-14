import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { buildGigBasicsInput, test } from "#lib/server/testing.js";

import { getGig, updateBasics } from "./gig.service";
import { markAnswerReminderSent } from "./gigNotice.service";
import { changeStatus, reopenGig } from "./gigStatus.service";

const today = "2026-11-14";

describe("gig status", () => {
  test("confirms a pending gig without closing it", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();

    const result = await changeStatus(db, {
      id,
      to: "confirmed",
      userId: user.id,
      reason: "",
      today,
    });
    const gig = await getGig(db, id);

    expect(result).toBe("changed");
    expect(gig?.basics.status).toBe("confirmed");
    expect(gig?.closure).toBeNull();
  });

  test("records when, by whom and why a gig was declined", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    const reason = faker.lorem.sentence();
    const before = new Date();

    await changeStatus(db, { id, to: "declined", userId: user.id, reason, today });
    const gig = await getGig(db, id);

    expect(gig?.basics.status).toBe("declined");
    expect(gig?.closure).toMatchObject({ by: user.name, reason });
    expect(gig?.closure?.at.getTime()).toBeGreaterThanOrEqual(before.getTime());
  });

  test("rejects a change the status does not allow", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig({ status: "confirmed" });
    const user = await insertUser();

    const result = await changeStatus(db, {
      id,
      to: "declined",
      userId: user.id,
      reason: "",
      today,
    });
    const gig = await getGig(db, id);

    expect(result).toBe("notAllowed");
    expect(gig?.basics.status).toBe("confirmed");
  });

  test("does not cancel a gig whose date has passed", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig({ status: "confirmed", date: "2026-11-13" });
    const user = await insertUser();

    const result = await changeStatus(db, {
      id,
      to: "cancelled",
      userId: user.id,
      reason: "",
      today,
    });

    expect(result).toBe("notAllowed");
  });

  test("cancels a gig on its day", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig({ status: "confirmed", date: today });
    const user = await insertUser();

    const result = await changeStatus(db, {
      id,
      to: "cancelled",
      userId: user.id,
      reason: "",
      today,
    });

    expect(result).toBe("changed");
  });

  test("reports an unknown gig", async ({ db, insertUser }) => {
    const user = await insertUser();
    const change = { id: faker.string.uuid(), to: "confirmed" as const, userId: user.id };

    const result = await changeStatus(db, { ...change, reason: "", today });

    expect(result).toBe("notFound");
  });

  test.for([
    { start: "pending", closed: "declined", reopened: "pending" },
    { start: "confirmed", closed: "cancelled", reopened: "confirmed" },
  ] as const)(
    "reopens a $closed gig as $reopened and clears the reason",
    async ({ start, closed, reopened }, { db, insertGig, insertUser }) => {
      const { id } = await insertGig({ status: start });
      const user = await insertUser();
      await changeStatus(db, {
        id,
        to: closed,
        userId: user.id,
        reason: faker.lorem.word(),
        today,
      });

      const result = await reopenGig(db, id, today);
      const gig = await getGig(db, id);

      expect(result).toBe("changed");
      expect(gig?.basics.status).toBe(reopened);
      expect(gig?.closure).toBeNull();
    },
  );

  test("does not reopen an open gig", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed" });

    const result = await reopenGig(db, id, today);

    expect(result).toBe("notAllowed");
  });

  test.for([
    { answerBy: "2026-11-13", kept: null },
    { answerBy: "2026-11-14", kept: "2026-11-14" },
  ])(
    "reopens a declined request with answer-by $answerBy as $kept",
    async ({ answerBy, kept }, { db, insertGig, insertUser }) => {
      const { id } = await insertGig({ status: "pending" });
      await updateBasics(db, id, buildGigBasicsInput({ date: "2026-12-12", answerBy }));
      const user = await insertUser();
      await changeStatus(db, { id, to: "declined", userId: user.id, reason: "", today });

      await reopenGig(db, id, today);
      const gig = await getGig(db, id);

      expect(gig?.basics.answerBy).toBe(kept);
    },
  );

  test("lets a reopened request remind open answers again", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig({ status: "pending" });
    await markAnswerReminderSent(db, id, new Date("2026-11-10T09:00:00Z"));
    const user = await insertUser();
    await changeStatus(db, { id, to: "declined", userId: user.id, reason: "", today });

    await reopenGig(db, id, today);
    const gig = await getGig(db, id);

    expect(gig?.answerReminderSentAt).toBeNull();
  });
});
