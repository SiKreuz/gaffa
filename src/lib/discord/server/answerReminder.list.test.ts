import { describe, expect } from "vitest";

import { answerGig } from "#lib/gig/server/rsvp.service.js";
import { toDay } from "#lib/server/clock.js";
import { test } from "#lib/server/testing.js";
import { listMembers } from "#lib/user/server/user.service.js";

import { listAnswerReminderGigs } from "./answerReminder.service";

const today = "2026-11-07";
const day = toDay(today);

const inDays = (days: number) => toDay(today).add({ days }).toString();

describe("listAnswerReminderGigs", () => {
  test("lists pending gigs whose answer-by date is within the lead days and someone is open", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const member = await insertUser();
    const due = await insertGig({ answerBy: inDays(2) });
    const dueToday = await insertGig({ answerBy: today });
    await insertGig({ answerBy: inDays(3) });
    await insertGig({ answerBy: inDays(-1) });
    await insertGig({ answerBy: null });
    await insertGig({ status: "confirmed", answerBy: inDays(1) });
    const answered = await insertGig({ answerBy: inDays(1) });
    await answerGig(db, { gigId: answered.id, userId: member.id, answer: "yes" });

    const gigs = await listAnswerReminderGigs(db, day, 2, await listMembers(db));

    expect(gigs.map((gig) => gig.id).toSorted()).toStrictEqual([due.id, dueToday.id].toSorted());
  });
});
