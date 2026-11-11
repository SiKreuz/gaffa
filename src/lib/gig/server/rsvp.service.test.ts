import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";
import { deleteUser } from "#lib/user/server/user.service.js";

import { getGig } from "./gig.service";
import { answerGig, clearAnswer } from "./rsvp.service";

describe("rsvp service", () => {
  test("stores a user's answer on the gig", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();

    const found = await answerGig(db, { gigId: id, userId: user.id, answer: "yes" });
    const gig = await getGig(db, id);

    expect(found).toBe(true);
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
    const { id } = await insertGig();
    const admin = await insertUser();
    const user = await insertUser();
    await answerGig(db, { gigId: id, userId: user.id, answer: "yes" });

    await deleteUser(db, admin.id, user.id);
    const gig = await getGig(db, id);

    expect(gig?.rsvps).toStrictEqual([]);
  });

  test("returns false for an unknown gig", async ({ db, insertUser }) => {
    const user = await insertUser();

    const found = await answerGig(db, {
      gigId: faker.string.uuid(),
      userId: user.id,
      answer: "yes",
    });

    expect(found).toBe(false);
  });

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

  test("returns false for an unknown member", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const found = await answerGig(db, { gigId: id, userId: faker.string.uuid(), answer: "yes" });

    expect(found).toBe(false);
  });

  test("resets a member's answer to open", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    await answerGig(db, { gigId: id, userId: user.id, answer: "yes" });

    await clearAnswer(db, { gigId: id, userId: user.id });
    const gig = await getGig(db, id);

    expect(gig?.rsvps).toStrictEqual([]);
  });

  test("resetting an open answer does nothing", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();

    await clearAnswer(db, { gigId: id, userId: user.id });
    const gig = await getGig(db, id);

    expect(gig?.rsvps).toStrictEqual([]);
  });
});
