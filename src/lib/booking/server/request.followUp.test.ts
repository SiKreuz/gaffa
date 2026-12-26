import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { toDay } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { setFollowUp } from "./request.service";

const today = "2027-02-10";
const day = toDay(today);
const date = "2027-05-01";

describe("setting a request's follow-up date", () => {
  test.for([today, "2027-03-01", date])(
    "stores the follow-up on %s",
    async (on, { db, insertGig }) => {
      const { id } = await insertGig({ status: "requested", date, followUpOn: "2027-02-15" });

      const result = await setFollowUp(db, { id, followUpOn: on, today: day });
      const gig = await getGig(db, id);

      expect(result).toBe("changed");
      expect(gig?.request?.followUpOn).toBe(on);
    },
  );

  test.for([
    { on: "2027-02-09", refusal: "pastDate" },
    { on: "2027-05-02", refusal: "afterGig" },
  ])("refuses a follow-up on $on as $refusal", async ({ on, refusal }, { db, insertGig }) => {
    const { id } = await insertGig({ status: "requested", date, followUpOn: "2027-02-15" });

    const result = await setFollowUp(db, { id, followUpOn: on, today: day });
    const gig = await getGig(db, id);

    expect(result).toBe(refusal);
    expect(gig?.request?.followUpOn).toBe("2027-02-15");
  });

  test("allows a follow-up until the last open day of a festival request", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig({ status: "requested", date, followUpOn: "2027-02-15" });
    await transaction(db, (tx) =>
      tx.orm.Gig.where({ id }).updateFirst({ openUntil: toDay("2027-05-03") }),
    );

    const result = await setFollowUp(db, { id, followUpOn: "2027-05-03", today: day });

    expect(result).toBe("changed");
  });

  test("refuses a gig that is no longer an open request", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "pending", date });

    const result = await setFollowUp(db, { id, followUpOn: "2027-03-01", today: day });

    expect(result).toBe("notAllowed");
  });

  test("reports an unknown gig", async ({ db }) => {
    const result = await setFollowUp(db, {
      id: fakeId("gig"),
      followUpOn: today,
      today: day,
    });

    expect(result).toBe("notFound");
  });
});
