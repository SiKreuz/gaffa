import { describe, expect } from "vitest";

import { answerGig } from "#lib/gig/server/rsvp.service.js";
import { putOnTour } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";
import { deleteUser } from "#lib/user/server/user.service.js";

import { getSettlement, settle } from "./settle.service";
import { getTourBooks } from "./tourBooks.service";

describe("a removed member who played", () => {
  test("is accepted on the gig they said yes to", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig({ status: "confirmed" });
    const [editor, removed] = [await insertUser(), await insertUser()];
    await answerGig(db, { gigId: gig.id, userId: removed.id, answer: "yes" });
    await deleteUser(db, editor.id, removed.id);

    const outcome = await settle(
      db,
      { gigId: gig.id },
      { by: editor.id, played: [{ gigId: gig.id, userIds: [editor.id, removed.id] }] },
    );
    const settlement = await getSettlement(db, { gigId: gig.id });

    expect(outcome).toBe("settled");
    expect(settlement?.shares.map((share) => share.person.name)).toContain(removed.name);
  });

  test("is refused on a gig they didn't say yes to", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig({ status: "confirmed" });
    const [editor, removed] = [await insertUser(), await insertUser()];
    await answerGig(db, { gigId: gig.id, userId: removed.id, answer: "no" });
    await deleteUser(db, editor.id, removed.id);

    const outcome = await settle(
      db,
      { gigId: gig.id },
      { by: editor.id, played: [{ gigId: gig.id, userIds: [removed.id] }] },
    );

    expect(outcome).toBe("invalid");
  });

  test("is ticked with their name on the tour gig they said yes to", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const [played, skipped] = [
      await insertGig({ status: "confirmed" }),
      await insertGig({ status: "confirmed" }),
    ];
    const tourId = await putOnTour(db, [played, skipped]);
    const [editor, removed] = [await insertUser(), await insertUser()];
    await answerGig(db, { gigId: played.id, userId: removed.id, answer: "yes" });
    await deleteUser(db, editor.id, removed.id);

    const books = await getTourBooks(db, tourId);
    const stop = (id: string) => books.gigs.find((gig) => gig.id === id);

    expect(stop(played.id)).toMatchObject({
      played: [removed.id],
      former: [{ id: removed.id, name: removed.name }],
    });
    expect(stop(skipped.id)).toMatchObject({ played: [], former: [] });
  });
});
