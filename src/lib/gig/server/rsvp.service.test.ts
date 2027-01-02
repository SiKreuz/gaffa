import { describe, expect } from "vitest";

import { toDay } from "#lib/server/clock.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { deleteUser } from "#lib/user/server/leaving.service.js";

import { getGig } from "./gig.service";
import { changeStatus } from "./gigStatus.service";
import { answerGig, clearAnswer } from "./rsvp.service";

describe("rsvp service", () => {
  test("stores a user's answer on the gig", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();

    const result = await answerGig(db, { gigId: id, userId: user.id, answer: "yes" });
    const gig = await getGig(db, id);

    expect(result).toBe("answered");
    expect(gig?.rsvps).toStrictEqual([{ userId: user.id, answer: "yes", answeredBy: null }]);
  });

  test("replaces an earlier answer", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();

    await answerGig(db, { gigId: id, userId: user.id, answer: "yes" });
    await answerGig(db, { gigId: id, userId: user.id, answer: "no" });
    const gig = await getGig(db, id);

    expect(gig?.rsvps).toStrictEqual([{ userId: user.id, answer: "no", answeredBy: null }]);
  });

  test("leaves out answers of deleted users", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig({ date: "2026-10-10" });
    const admin = await insertUser();
    const user = await insertUser();
    await answerGig(db, { gigId: id, userId: user.id, answer: "yes" });

    await deleteUser(db, admin.id, user.id);
    const gig = await getGig(db, id);

    expect(gig?.rsvps).toStrictEqual([]);
  });

  test("reports an unknown gig", async ({ db, insertUser }) => {
    const user = await insertUser();

    const result = await answerGig(db, {
      gigId: fakeId("gig"),
      userId: user.id,
      answer: "yes",
    });

    expect(result).toBe("notFound");
  });

  test.for(["declined", "cancelled"] as const)(
    "refuses answers on a %s gig",
    async (status, { db, insertGig, insertUser }) => {
      const { id } = await insertGig({ status });
      const user = await insertUser();

      const result = await answerGig(db, { gigId: id, userId: user.id, answer: "yes" });
      const gig = await getGig(db, id);

      expect(result).toBe("closed");
      expect(gig?.rsvps).toStrictEqual([]);
    },
  );

  test("names the admin who answered for a member", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const [admin, member] = [await insertUser(), await insertUser()];

    await answerGig(db, { gigId: id, userId: member.id, answer: "yes", answeredById: admin.id });
    const gig = await getGig(db, id);

    expect(gig?.rsvps).toStrictEqual([
      { userId: member.id, answer: "yes", answeredBy: admin.name },
    ]);
  });

  test("drops the admin's name once the member answers again", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const [admin, member] = [await insertUser(), await insertUser()];
    await answerGig(db, { gigId: id, userId: member.id, answer: "yes", answeredById: admin.id });

    await answerGig(db, { gigId: id, userId: member.id, answer: "no" });
    const gig = await getGig(db, id);

    expect(gig?.rsvps).toStrictEqual([{ userId: member.id, answer: "no", answeredBy: null }]);
  });

  test("names nobody when an admin answers for themselves", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const admin = await insertUser();

    await answerGig(db, { gigId: id, userId: admin.id, answer: "yes", answeredById: admin.id });
    const gig = await getGig(db, id);

    expect(gig?.rsvps).toStrictEqual([{ userId: admin.id, answer: "yes", answeredBy: null }]);
  });

  test("reports an unknown member", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const result = await answerGig(db, { gigId: id, userId: fakeId("user"), answer: "yes" });

    expect(result).toBe("notFound");
  });

  test("resets a member's answer to open", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    await answerGig(db, { gigId: id, userId: user.id, answer: "yes" });

    await clearAnswer(db, { gigId: id, userId: user.id });
    const gig = await getGig(db, id);

    expect(gig?.rsvps).toStrictEqual([]);
  });

  test("keeps the answers of a closed gig", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    await answerGig(db, { gigId: id, userId: user.id, answer: "yes" });
    const today = "2026-11-14";
    await changeStatus(db, {
      id,
      to: "declined",
      userId: user.id,
      reason: "",
      today: toDay(today),
    });

    const result = await clearAnswer(db, { gigId: id, userId: user.id });
    const gig = await getGig(db, id);

    expect(result).toBe("closed");
    expect(gig?.rsvps).toHaveLength(1);
  });

  test("resetting an open answer does nothing", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();

    await clearAnswer(db, { gigId: id, userId: user.id });
    const gig = await getGig(db, id);

    expect(gig?.rsvps).toStrictEqual([]);
  });
});
