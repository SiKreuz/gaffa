import { describe, expect } from "vitest";

import { inDays, sayAvailable } from "#lib/server/crewTesting.js";
import { test } from "#lib/server/routeTesting.js";
import { buildTechInput } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { load as loadHome } from "./+page.server";
import { load as loadCalendar } from "./calendar/+page.server";

describe("gig lists for crew", () => {
  test("hold the gigs they mix, the open offers and those without need for them", async ({
    db,
    visit,
    insertGig,
    insertCrew,
  }) => {
    const [mixed, offer, unneeded] = [
      await insertGig({ date: inDays(1) }),
      await insertGig({ date: inDays(2) }),
      await insertGig({ date: inDays(3) }),
    ];
    await insertGig({ status: "requested", date: inDays(4) });
    const crew = await insertCrew();
    await updateTech(db, mixed.id, buildTechInput({ soundEngineers: [crew.id] }));

    await sayAvailable(db, unneeded.id, crew.id);
    await updateTech(db, unneeded.id, buildTechInput({ houseEngineer: true }));

    const home = await visit({ route: "/", params: {}, as: crew.id }, loadHome);

    expect(home.result).toMatchObject({
      gigs: [],
      crewGigs: {
        gigs: [{ id: mixed.id }],
        offers: [{ id: offer.id, answer: null }],
        unneeded: [{ id: unneeded.id }],
      },
    });
  });

  test("show open offers in the calendar, but no other gigs or rehearsals", async ({
    db,
    visit,
    insertGig,
    insertRehearsal,
    insertMember,
    insertCrew,
  }) => {
    const [mixed, offer] = [
      await insertGig({ date: inDays(1) }),
      await insertGig({ date: inDays(2) }),
    ];
    await insertGig({ status: "requested", date: inDays(3) });
    const rehearsal = await insertRehearsal();
    const [member, crew] = [await insertMember(), await insertCrew()];
    await updateTech(db, mixed.id, buildTechInput({ soundEngineers: [crew.id] }));
    const open = (as: typeof crew.id) =>
      visit({ route: "/calendar", params: {}, as }, loadCalendar);

    const [forMember, forCrew] = [await open(member.id), await open(crew.id)];

    expect(forCrew.result).toMatchObject({
      gigs: [{ id: mixed.id }, { id: offer.id, status: "pending" }],
      rehearsals: [],
    });
    expect(forMember.result).toMatchObject({
      gigs: [{}, {}, {}],
      rehearsals: [{ id: rehearsal.id }],
    });
  });
});

describe("gig list for members", () => {
  test("shows the open tasks to booking only", async ({ visit, insertGig, insertMember }) => {
    await insertGig({ status: "confirmed" });
    const [viewer, booking] = [await insertMember(), await insertMember("booking")];
    const open = (as: typeof viewer.id) => visit({ route: "/", params: {}, as }, loadHome);

    const [forViewer, forBooking] = [await open(viewer.id), await open(booking.id)];

    expect(forViewer.result).toMatchObject({ gigs: [{ tasks: null }], crewGigs: null });
    expect(forBooking.result).toMatchObject({ gigs: [{ tasks: {} }], crewGigs: null });
  });
});
