import { describe, expect } from "vitest";

import { answerGig } from "#lib/gig/server/rsvp.service.js";
import { putOnTour } from "#lib/server/financeTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { changeUser, deleteUser } from "#lib/user/server/leaving.service.js";

import { setEngineerShare } from "./engineerShare.service";
import { getSettlement, settle } from "./settle.service";
import { getTourBooks } from "./tourBooks.service";

const date = "2026-10-10";

describe("a removed member who played", () => {
  test("is accepted on the gig they said yes to", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig({ status: "confirmed", date });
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
    const gig = await insertGig({ status: "confirmed", date });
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
      await insertGig({ status: "confirmed", date }),
      await insertGig({ status: "confirmed", date }),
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

describe("a member who played and is crew now", () => {
  test("stays in the split of the gig they said yes to", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig({ status: "confirmed", date });
    const tourId = await putOnTour(db, [gig]);
    const [admin, player] = [await insertUser(), await insertUser()];
    await answerGig(db, { gigId: gig.id, userId: player.id, answer: "yes" });
    await changeUser(db, admin.id, { id: player.id, crew: true, roles: [] });

    const books = await getTourBooks(db, tourId);
    const outcome = await settle(
      db,
      { tourId },
      { by: admin.id, played: [{ gigId: gig.id, userIds: [player.id] }] },
    );

    expect(books.gigs[0]).toMatchObject({
      played: [player.id],
      former: [{ id: player.id, name: player.name }],
    });
    expect(outcome).toBe("settled");
  });
});

describe("a removed sound engineer who mixed", () => {
  test("stays in the tour's split with their name and agreed share", async ({
    db,
    insertGig,
    insertCrew,
    insertUser,
  }) => {
    const gig = await insertGig({ status: "confirmed", date });
    const tourId = await putOnTour(db, [gig]);
    const [admin, engineer] = [await insertUser(), await insertCrew()];
    await updateTech(db, gig.id, buildTechInput({ soundEngineers: [engineer.id] }));
    await setEngineerShare(db, { gigId: gig.id, userId: engineer.id, amount: 120 });
    await deleteUser(db, admin.id, engineer.id);

    const books = await getTourBooks(db, tourId);

    expect(books.gigs[0]).toMatchObject({
      engineers: [{ id: engineer.id, share: 120 }],
      played: [engineer.id],
      former: [{ id: engineer.id, name: engineer.name }],
    });
  });
});
