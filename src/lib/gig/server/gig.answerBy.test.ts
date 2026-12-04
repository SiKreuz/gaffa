import { describe, expect } from "vitest";

import { toDate } from "#lib/server/clock.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { getGig, updateAnswerBy } from "./gig.service";
import { markAnswerReminderSent } from "./gigNotice.service";

const date = "2027-06-12";
const sentAt = Temporal.Instant.from("2027-05-10T08:00:00Z");

describe("answer-by date", () => {
  test.for(["2027-05-24", "2027-06-12", null])(
    "stores the answer-by date %o",
    async (answerBy, { db, insertGig }) => {
      const { id } = await insertGig({ date, answerBy: "2027-05-17" });

      const result = await updateAnswerBy(db, id, answerBy);
      const gig = await getGig(db, id);

      expect(result).toBe("updated");
      expect(gig?.basics.answerBy).toBe(answerBy);
    },
  );

  test("rejects an answer-by date after the gig", async ({ db, insertGig }) => {
    const { id } = await insertGig({ date, answerBy: "2027-05-17" });

    const result = await updateAnswerBy(db, id, "2027-06-13");
    const gig = await getGig(db, id);

    expect(result).toBe("afterGig");
    expect(gig?.basics.answerBy).toBe("2027-05-17");
  });

  test("reports an unknown gig", async ({ db }) => {
    const result = await updateAnswerBy(db, fakeId("gig"), null);

    expect(result).toBe("notFound");
  });

  test("plans the answer reminder again for a new date", async ({ db, insertGig }) => {
    const { id } = await insertGig({ date, answerBy: "2027-05-17" });
    await markAnswerReminderSent(db, id, sentAt);

    await updateAnswerBy(db, id, "2027-05-24");
    const gig = await getGig(db, id);

    expect(gig?.answerReminderSentAt).toBeNull();
  });

  test("keeps the sent answer reminder when the date stays", async ({ db, insertGig }) => {
    const { id } = await insertGig({ date, answerBy: "2027-05-17" });
    await markAnswerReminderSent(db, id, sentAt);

    await updateAnswerBy(db, id, "2027-05-17");
    const gig = await getGig(db, id);

    expect(gig?.answerReminderSentAt).toStrictEqual(toDate(sentAt));
  });
});
