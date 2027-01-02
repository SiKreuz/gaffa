import { getIntlayer } from "intlayer";
import { describe, expect } from "vitest";

import { createAttachment } from "#lib/attachment/server/attachment.service.js";
import { listCrewAnswers } from "#lib/gig/server/crewOffer.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { updateAccommodation } from "#lib/hospitality/server/hospitality.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import { inDays } from "#lib/server/crewTesting.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { invoiceFile } from "#lib/server/invoiceTesting.js";
import { test } from "#lib/server/routeTesting.js";
import {
  buildAccommodationInput,
  buildCarInput,
  buildLodgingInput,
  buildTravelInput,
} from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { load } from "./+page.server";
import { gigActions } from "./actions.server";
import { load as loadDaySheet } from "./daysheet/+page.server";
import { GET as getFile } from "./files/[fileId]/+server";
import { sectionActions } from "./sections.server";
import { load as loadSetlist } from "./setlist/+page.server";

const { errors } = getIntlayer("messages", "de");

// A path every crew user may reach, so that only the handler itself can refuse.
const pastTheGate = "/calendar";

const page = (id: GigId, as: UserId) => ({
  route: "/gigs/[id]" as const,
  params: { id },
  as,
});

const answer = (id: GigId, as: UserId, form: Record<string, string>) => ({
  ...page(id, as),
  search: "?/crewAnswer",
  form,
});

describe("an open offer", () => {
  test("shows crew the offer and nothing else of the gig", async ({
    visit,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const crew = await insertCrew();

    const { result } = await visit(page(id, crew.id), load);

    expect(result).toMatchObject({ view: "offer", offer: { id, answer: null } });
    expect(result).not.toHaveProperty("gig");
  });

  test("takes only the signed-in person's own answer", async ({
    db,
    visit,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const [crew, other] = [await insertCrew(), await insertCrew()];
    const form = { answer: "no", userId: other.id };

    const visited = await visit(answer(id, crew.id, form), gigActions.crewAnswer);

    expect(visited.status).toBe(200);
    expect(await listCrewAnswers(db, id)).toStrictEqual([{ userId: crew.id, answer: "no" }]);
  });

  test.for([
    { label: "someone else is picked", asked: (id: GigId) => id },
    { label: "the gig doesn't exist", asked: () => fakeId("gig") },
  ])(
    "gives the same reason for taking no answer when $label",
    async ({ asked }, { db, visit, insertGig, insertCrew }) => {
      const { id } = await insertGig({ date: inDays(7) });
      const [crew, colleague] = [await insertCrew(), await insertCrew()];
      await addGigEngineer(db, id, colleague.id);

      const target = answer(asked(id), crew.id, { answer: "yes" });
      const visited = await visit(target, gigActions.crewAnswer);

      expect(visited).toMatchObject({
        status: 400,
        reached: true,
        result: {
          status: 400,
          data: { section: "rsvp", errors: { _: errors.crewAnswerClosed } },
        },
      });
      expect(await storedCrewAnswers(db, id)).toStrictEqual([]);
    },
  );

  test("refuses an unknown answer", async ({ visit, insertGig, insertCrew }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const crew = await insertCrew();

    const visited = await visit(answer(id, crew.id, { answer: "maybe" }), gigActions.crewAnswer);

    expect(visited.status).toBe(400);
  });

  test("takes no answer from a band member", async ({ visit, insertGig, insertMember }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const member = await insertMember("admin");

    const visited = await visit(answer(id, member.id, { answer: "yes" }), gigActions.crewAnswer);

    expect(visited.status).toBe(404);
  });

  test("keeps the day sheet, setlist and files closed, even past the gate", async ({
    db,
    root,
    visit,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const crew = await insertCrew();
    const file = { file: invoiceFile(), kind: "rider", uploadedById: null } as const;
    const fileId = await createAttachment(db, root, { gigId: id }, file);
    const own = { params: { id }, as: crew.id };
    const ownFile = { params: { id, fileId: String(fileId) }, as: crew.id };
    const open = async (past: { path?: string }) => [
      (await visit({ ...own, ...past, route: "/gigs/[id]/daysheet" }, loadDaySheet)).status,
      (await visit({ ...own, ...past, route: "/gigs/[id]/setlist" }, loadSetlist)).status,
      (await visit({ ...ownFile, ...past, route: "/gigs/[id]/files/[fileId]" }, getFile)).status,
    ];

    const statuses = [...(await open({})), ...(await open({ path: pastTheGate }))];

    expect(statuses).toStrictEqual([404, 404, 404, 404, 404, 404]);
  });

  test("offers no seat, bed or ledger entry, even past the gate", async ({
    db,
    visit,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const crew = await insertCrew();
    const carId = await createCar(db, buildCarInput({ seats: null }));
    await updateTravel(db, id, buildTravelInput({ carIds: [carId] }));
    const spots = [buildLodgingInput({ guestIds: [], beds: null })];
    await updateAccommodation(db, id, buildAccommodationInput({ spots }));
    const gig = await getGig(db, id);
    const lodgingId = String(gig?.accommodation.spots[0]?.id);
    const entry = { direction: "expense", category: "travel", amount: "10", date: inDays(0) };
    const posts = [
      { action: "takeSeat", form: { carId } },
      { action: "sleepHere", form: { lodgingId } },
      { action: "addEntry", form: { ...entry, scope: "gig", gigId: id, heldById: crew.id } },
    ] as const;

    const statuses = [];
    for (const { action, form } of posts) {
      const target = { ...page(id, crew.id), search: `?/${action}`, form };
      const gated = await visit(target, sectionActions[action]);
      const ungated = await visit({ ...target, path: pastTheGate }, sectionActions[action]);
      statuses.push([gated.status, gated.reached, ungated.status]);
    }

    expect(statuses).toStrictEqual(posts.map(() => [404, false, 404]));
  });

  test("stays invisible while it is only a request", async ({ visit, insertGig, insertCrew }) => {
    const { id } = await insertGig({ status: "requested", date: inDays(7) });
    const crew = await insertCrew();

    const opened = await visit({ ...page(id, crew.id), path: pastTheGate }, load);
    const answered = await visit(
      { ...answer(id, crew.id, { answer: "yes" }), path: pastTheGate },
      gigActions.crewAnswer,
    );

    expect([opened.status, answered.status]).toStrictEqual([404, 400]);
  });
});

describe("a picked engineer", () => {
  test("keeps the full page after saying they can't", async ({
    db,
    visit,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const crew = await insertCrew();
    await addGigEngineer(db, id, crew.id);

    await visit(answer(id, crew.id, { answer: "no" }), gigActions.crewAnswer);
    const { result } = await visit(page(id, crew.id), load);

    expect(result).toMatchObject({ view: "crew", gig: { id }, ownAnswer: { answer: "no" } });
  });
});
