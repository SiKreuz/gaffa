import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";
import { changeUser } from "#lib/user/server/user.service.js";

import { getGig } from "./gig.service";
import { answerGig } from "./rsvp.service";

describe("rsvp service", () => {
  test("stores a user's answer on the gig", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();

    const found = await answerGig(db, { gigId: id, userId: user.id, answer: "yes" });
    const gig = await getGig(db, id);

    expect(found).toBe(true);
    expect(gig?.rsvps).toStrictEqual([{ userId: user.id, answer: "yes" }]);
  });

  test("replaces an earlier answer", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();

    await answerGig(db, { gigId: id, userId: user.id, answer: "yes" });
    await answerGig(db, { gigId: id, userId: user.id, answer: "no" });
    const gig = await getGig(db, id);

    expect(gig?.rsvps).toStrictEqual([{ userId: user.id, answer: "no" }]);
  });

  test("leaves out answers of deactivated users", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const admin = await insertUser();
    const user = await insertUser();
    await answerGig(db, { gigId: id, userId: user.id, answer: "yes" });

    await changeUser(db, admin.id, { id: user.id, active: false });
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
});
