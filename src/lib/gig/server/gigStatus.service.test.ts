import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { closeRequest, markVenueTold } from "#lib/booking/server/request.service.js";
import { now, toDay } from "#lib/server/clock.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { getGig, updateBasics } from "./gig.service";
import { markAnswerReminderSent } from "./gigNotice.service";
import { changeStatus, gigStatusOf, reopenGig } from "./gigStatus.service";

const today = "2026-11-14";
const day = toDay(today);

describe("gig status", () => {
  test("confirms a pending gig without closing it", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();

    const result = await changeStatus(db, {
      id,
      to: "confirmed",
      userId: user.id,
      reason: "",
      today: day,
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
    const before = now();

    await changeStatus(db, { id, to: "declined", userId: user.id, reason, today: day });
    const gig = await getGig(db, id);

    expect(gig?.basics.status).toBe("declined");
    expect(gig?.closure).toMatchObject({ by: user.name, reason });
    expect(gig?.closure?.at.getTime()).toBeGreaterThanOrEqual(before.epochMilliseconds);
  });

  test("rejects a change the status does not allow", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig({ status: "confirmed" });
    const user = await insertUser();

    const result = await changeStatus(db, {
      id,
      to: "declined",
      userId: user.id,
      reason: "",
      today: day,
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
      today: day,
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
      today: day,
    });

    expect(result).toBe("changed");
  });

  test("reads a gig's status", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "requested" });

    const status = await gigStatusOf(db, id);

    expect(status).toBe("requested");
  });

  test("reads no status for an unknown gig", async ({ db }) => {
    const status = await gigStatusOf(db, fakeId("gig"));

    expect(status).toBeUndefined();
  });

  test("reports an unknown gig", async ({ db, insertUser }) => {
    const user = await insertUser();
    const change = { id: fakeId("gig"), to: "confirmed" as const, userId: user.id };

    const result = await changeStatus(db, { ...change, reason: "", today: day });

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
        today: day,
      });

      const result = await reopenGig(db, id, day);
      const gig = await getGig(db, id);

      expect(result).toBe("changed");
      expect(gig?.basics.status).toBe(reopened);
      expect(gig?.closure).toBeNull();
    },
  );

  test("reopens a closed request as requested, with a fresh outcome", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig({ status: "requested", followUpOn: "2026-11-20" });
    const user = await insertUser();
    await closeRequest(db, { id, outcome: "withdrawn", note: faker.lorem.word(), userId: user.id });
    await markVenueTold(db, id);

    await reopenGig(db, id, day);
    const gig = await getGig(db, id);

    expect(gig?.basics.status).toBe("requested");
    expect(gig?.closure).toBeNull();
    expect(gig?.request).toMatchObject({ outcome: null, venueToldAt: null });
  });

  test.for([
    { followUpOn: "2026-11-13", reset: "2026-11-21" },
    { followUpOn: "2026-11-14", reset: "2026-11-14" },
    { followUpOn: "2026-11-13", date: "2026-11-17", reset: "2026-11-17" },
    { followUpOn: "2026-11-13", date: "2026-11-14", reset: null },
  ])(
    "reopens a request with follow-up $followUpOn as $reset",
    async ({ followUpOn, date = "2027-03-01", reset }, { db, insertGig, insertUser }) => {
      const { id } = await insertGig({ status: "requested", date, followUpOn });
      const user = await insertUser();
      await closeRequest(db, { id, outcome: "noAnswer", note: "", userId: user.id });

      await reopenGig(db, id, day);
      const gig = await getGig(db, id);

      expect(gig?.request?.followUpOn).toBe(reset);
    },
  );

  test("does not reopen an open gig", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed" });

    const result = await reopenGig(db, id, day);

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
      await changeStatus(db, {
        id,
        to: "declined",
        userId: user.id,
        reason: "",
        today: day,
      });

      await reopenGig(db, id, day);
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
    await markAnswerReminderSent(db, id, Temporal.Instant.from("2026-11-10T09:00:00Z"));
    const user = await insertUser();
    await changeStatus(db, {
      id,
      to: "declined",
      userId: user.id,
      reason: "",
      today: day,
    });

    await reopenGig(db, id, day);
    const gig = await getGig(db, id);

    expect(gig?.answerReminderSentAt).toBeNull();
  });
});
