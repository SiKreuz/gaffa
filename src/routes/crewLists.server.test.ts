import { describe, expect } from "vitest";

import { test } from "#lib/server/routeTesting.js";
import { buildTechInput } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { load as loadHome } from "./+page.server";
import { load as loadCalendar } from "./calendar/+page.server";

describe("gig lists for crew", () => {
  test("list only the gigs they mix", async ({ db, visit, insertGig, insertCrew }) => {
    const [mixed] = [await insertGig(), await insertGig()];
    const crew = await insertCrew();
    await updateTech(db, mixed.id, buildTechInput({ soundEngineers: [crew.id] }));

    const home = await visit({ route: "/", params: {}, as: crew.id }, loadHome);

    expect(home.result).toMatchObject({ gigs: [], crewGigs: [{ id: mixed.id }] });
  });

  test("leave other gigs and rehearsals out of the calendar", async ({
    db,
    visit,
    insertGig,
    insertRehearsal,
    insertMember,
    insertCrew,
  }) => {
    const [mixed] = [await insertGig(), await insertGig()];
    const rehearsal = await insertRehearsal();
    const [member, crew] = [await insertMember(), await insertCrew()];
    await updateTech(db, mixed.id, buildTechInput({ soundEngineers: [crew.id] }));
    const open = (as: typeof crew.id) =>
      visit({ route: "/calendar", params: {}, as }, loadCalendar);

    const [forMember, forCrew] = [await open(member.id), await open(crew.id)];

    expect(forCrew.result).toMatchObject({ gigs: [{ id: mixed.id }], rehearsals: [] });
    expect(forMember.result).toMatchObject({
      gigs: [{}, {}],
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
