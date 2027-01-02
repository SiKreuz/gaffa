import { assert, describe, expect } from "vitest";

import { currentDay } from "#lib/server/clock.js";
import {
  inDays,
  sayAvailable,
  storeCrewAnswers,
  storedCrewAnswers,
} from "#lib/server/crewTesting.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { buildTechInput, test, userClaims } from "#lib/server/testing.js";
import { createCrewWithoutAccount } from "#lib/server/userTesting.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { changeUser } from "#lib/user/server/leaving.service.js";

import { listCrewGigs } from "./crewGig.service";
import {
  answerAsCrew,
  crewView,
  getCrewOffer,
  listCrewReplies,
  listCrewOffers,
  listUnneededGigs,
  ownCrewAnswer,
} from "./crewOffer.service";
import { getGig, updateTimetable } from "./gig.service";

const keysOf = (value: object) => Object.keys(value).toSorted();

describe("open offers", () => {
  test("hold only what a sound engineer needs to answer", async ({
    db,
    insertGig,
    insertVenue,
    insertCrew,
  }) => {
    const venue = await insertVenue();
    const gig = await insertGig({ venueId: venue.id, date: inDays(7) });
    const crew = await insertCrew();
    await updateTimetable(db, gig.id, [
      { kind: "getin", label: "", start: "16:00", end: "", fixed: false },
    ]);

    const offer = await getCrewOffer(db, { gigId: gig.id, userId: crew.id });

    assert(offer?.venue);
    expect(keysOf(offer)).toStrictEqual(
      [
        "answer",
        "date",
        "departure",
        "expectedPay",
        "getIn",
        "id",
        "showTime",
        "status",
        "title",
        "venue",
      ].toSorted(),
    );
    expect(keysOf(offer.venue)).toStrictEqual(["city", "name"]);
    expect(offer).toMatchObject({ id: gig.id, getIn: "16:00", answer: null });
  });

  test.for(["pending", "confirmed"] as const)(
    "show a %s gig from today on to every crew user",
    async (status, { db, insertGig, insertCrew }) => {
      const { id } = await insertGig({ status, date: inDays(0) });
      const crew = await insertCrew();

      const offers = await listCrewOffers(db, crew.id);

      expect(offers).toMatchObject([{ id }]);
      expect(await crewView(db, { gigId: id, userId: crew.id })).toBe("offer");
    },
  );

  test("never show a colleague's answer as one's own", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const [crew, colleague] = [await insertCrew(), await insertCrew()];
    await sayAvailable(db, id, colleague.id);
    const own = { gigId: id, userId: crew.id };

    expect(await getCrewOffer(db, own)).toMatchObject({ answer: null });
    expect(await listCrewOffers(db, crew.id)).toMatchObject([{ id, answer: null }]);
    expect(await ownCrewAnswer(db, own)).toStrictEqual({ answer: null });
  });

  test.for([
    { label: "requested", gig: { status: "requested" as const } },
    { label: "declined", gig: { status: "declined" as const } },
    { label: "cancelled", gig: { status: "cancelled" as const } },
    { label: "past", gig: { date: inDays(-1) } },
  ])("leave out a $label gig", async ({ gig }, { db, insertGig, insertCrew }) => {
    const { id } = await insertGig({ status: "confirmed", date: inDays(7), ...gig });
    const crew = await insertCrew();
    const own = { gigId: id, userId: crew.id };

    const answer = await answerAsCrew(db, { ...own, answer: "yes" });

    expect(await listCrewOffers(db, crew.id)).toStrictEqual([]);
    expect(await crewView(db, own)).toBeUndefined();
    expect(answer).toBe("closed");
  });

  test("disappear once somebody is picked or the venue provides the engineer", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const [picked, house] = [
      await insertGig({ date: inDays(7) }),
      await insertGig({ date: inDays(8) }),
    ];
    const [crew, other] = [await insertCrew(), await insertCrew()];
    await updateTech(db, picked.id, buildTechInput({ soundEngineers: [other.id] }));
    await updateTech(db, house.id, buildTechInput({ houseEngineer: true }));

    const offers = await listCrewOffers(db, crew.id);

    expect(offers).toStrictEqual([]);
    expect(await crewView(db, { gigId: picked.id, userId: crew.id })).toBeUndefined();
    expect(await crewView(db, { gigId: picked.id, userId: other.id })).toBe("full");
    expect(await crewView(db, { gigId: house.id, userId: crew.id })).toBeUndefined();
  });
});

describe("gigs that don't need someone who was available", () => {
  test("are the upcoming ones with another or a house engineer", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const [other, house, mine, open] = [
      await insertGig({ date: inDays(1) }),
      await insertGig({ date: inDays(2) }),
      await insertGig({ date: inDays(3) }),
      await insertGig({ date: inDays(4) }),
    ];
    const [crew, colleague] = [await insertCrew(), await insertCrew()];
    for (const gig of [other, house, mine, open]) {
      await sayAvailable(db, gig.id, crew.id);
    }
    await updateTech(db, other.id, buildTechInput({ soundEngineers: [colleague.id] }));
    await updateTech(db, house.id, buildTechInput({ houseEngineer: true }));
    await updateTech(db, mine.id, buildTechInput({ soundEngineers: [crew.id, colleague.id] }));

    const unneeded = await listUnneededGigs(db, crew.id);

    expect(unneeded.map((gig) => gig.id)).toStrictEqual([other.id, house.id]);
    expect(await listUnneededGigs(db, colleague.id)).toStrictEqual([]);
    expect(await listUnneededGigs(db, crew.id, currentDay().add({ days: 3 }))).toStrictEqual([]);
  });
});

describe("gigs that fell through", () => {
  test.for([
    { label: "a cancelled gig", fields: { status: "cancelled" as const }, listed: 1 },
    { label: "a declined offer", fields: { status: "declined" as const }, listed: 1 },
    {
      label: "a request that was never an offer",
      fields: { status: "declined" as const, requestedAt: inDays(0) },
      listed: 0,
    },
    {
      label: "a gig already over",
      fields: { status: "cancelled" as const, date: inDays(-1) },
      listed: 0,
    },
  ])("$label: $listed for who was available", async (fell, { db, insertGig, insertCrew }) => {
    const { id } = await insertGig({ date: inDays(7), ...fell.fields });
    const [available, out, picked] = [await insertCrew(), await insertCrew(), await insertCrew()];
    await addGigEngineer(db, id, picked.id);
    await storeCrewAnswers(db, id, [
      { userId: available.id, answer: "yes" },
      { userId: out.id, answer: "no" },
      { userId: picked.id, answer: "yes" },
    ]);

    expect(await listUnneededGigs(db, available.id)).toHaveLength(fell.listed);
    expect(await listUnneededGigs(db, out.id)).toStrictEqual([]);
    expect(await listUnneededGigs(db, picked.id)).toStrictEqual([]);
  });
});

describe("the replies booking sees", () => {
  test("keep the no of a picked engineer who became a member", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const [promoted, silent, actor] = [await insertCrew(), await insertCrew(), await insertCrew()];
    await addGigEngineer(db, id, promoted.id);
    await addGigEngineer(db, id, await createCrewWithoutAccount(db, userClaims().name));
    await answerAsCrew(db, { gigId: id, userId: promoted.id, answer: "no" });
    await changeUser(db, actor.id, { id: promoted.id, crew: false, roles: [] });

    const replies = await listCrewReplies(db, id);

    expect(new Map(replies.map((reply) => [reply.id, reply.answer]))).toStrictEqual(
      new Map([
        [promoted.id, "no"],
        [silent.id, null],
        [actor.id, null],
      ]),
    );
  });

  test("list everyone in the crew who can sign in, answered or not", async ({
    db,
    insertGig,
    insertCrew,
    insertUser,
  }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const [available, silent] = [await insertCrew(), await insertCrew()];
    await insertUser();
    await createCrewWithoutAccount(db, userClaims().name);
    await sayAvailable(db, id, available.id);

    const replies = await listCrewReplies(db, id);

    expect(new Map(replies.map((reply) => [reply.id, reply.answer]))).toStrictEqual(
      new Map([
        [available.id, "yes"],
        [silent.id, null],
      ]),
    );
  });

  test("are empty once the gig takes no more answers", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig({ date: inDays(-1) });
    await insertCrew();

    expect(await listCrewReplies(db, id)).toStrictEqual([]);
  });
});

describe("answering as crew", () => {
  test("replaces the earlier answer and touches nothing else on the gig", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const crew = await insertCrew();
    const own = { gigId: id, userId: crew.id };
    const before = await getGig(db, id);

    await answerAsCrew(db, { ...own, answer: "no" });
    const answered = await answerAsCrew(db, { ...own, answer: "yes" });

    expect(answered).toBe("answered");
    expect(await storedCrewAnswers(db, id)).toStrictEqual([{ userId: crew.id, answer: "yes" }]);
    expect(await getGig(db, id)).toStrictEqual(before);
  });

  test("is for crew only", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const member = await insertUser();

    const answered = await answerAsCrew(db, { gigId: id, userId: member.id, answer: "yes" });

    expect(answered).toBe("notFound");
    expect(await storedCrewAnswers(db, id)).toStrictEqual([]);
  });

  test("lets a picked engineer say they can't, without taking them off", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const crew = await insertCrew();
    const own = { gigId: id, userId: crew.id };
    await addGigEngineer(db, id, crew.id);

    const answered = await answerAsCrew(db, { ...own, answer: "no" });

    expect(answered).toBe("answered");
    expect(await ownCrewAnswer(db, own)).toStrictEqual({ answer: "no" });
    expect(await listCrewGigs(db, crew.id)).toMatchObject([{ id, answer: "no" }]);
    expect((await getGig(db, id))?.tech.soundEngineers).toMatchObject([{ id: crew.id }]);
  });

  test("is closed on a gig already played", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig({ date: inDays(-1) });
    const crew = await insertCrew();
    const own = { gigId: id, userId: crew.id };
    await addGigEngineer(db, id, crew.id);

    const answered = await answerAsCrew(db, { ...own, answer: "no" });

    expect(answered).toBe("closed");
    expect(await ownCrewAnswer(db, own)).toBeNull();
  });
});
