import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { updateBasics } from "#lib/gig/server/gig.service.js";
import { test } from "#lib/server/routeTesting.js";
import { buildGigBasicsInput, buildTechInput } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { load as loadGig } from "./+page.server";
import { load as loadDaySheet } from "./daysheet/+page.server";
import { load as loadSetlist } from "./setlist/+page.server";

describe("gig notes", () => {
  test("reach the crew page, but never the day sheet or the setlist", async ({
    db,
    visit,
    insertGig,
    insertVenue,
    insertCrew,
    insertMember,
  }) => {
    const notes = { gig: faker.string.uuid(), venue: faker.string.uuid() };
    const venue = await insertVenue({ notes: notes.venue });
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateBasics(db, id, buildGigBasicsInput({ venueId: venue.id, notes: notes.gig }));
    await updateTech(db, id, buildTechInput({ soundEngineers: [crew.id] }));
    const member = await insertMember();
    const params = { id };

    const page = await visit({ route: "/gigs/[id]", params, as: crew.id }, loadGig);
    const printed = [];
    for (const as of [crew.id, member.id]) {
      printed.push(
        await visit({ route: "/gigs/[id]/daysheet", params, as }, loadDaySheet),
        await visit({ route: "/gigs/[id]/setlist", params, as }, loadSetlist),
      );
    }

    expect(page.result).toMatchObject({
      gig: { basics: { notes: notes.gig }, venue: { notes: notes.venue } },
    });
    expect(printed.map(({ status }) => status)).toStrictEqual([200, 200, 200, 200]);
    const sent = JSON.stringify(printed.map(({ result }) => result));
    expect(sent).toContain(id);
    expect(sent).not.toContain(notes.gig);
    expect(sent).not.toContain(notes.venue);
  });

  test("come with the answers of the band, without the engineer among the members", async ({
    db,
    visit,
    insertGig,
    insertCrew,
    insertMember,
  }) => {
    const { id } = await insertGig();
    const [crew, member] = [await insertCrew(), await insertMember()];
    await updateTech(db, id, buildTechInput({ soundEngineers: [crew.id] }));

    const { result } = await visit({ route: "/gigs/[id]", params: { id }, as: crew.id }, loadGig);

    expect(result).toMatchObject({ members: [{ id: member.id }], gig: { answers: [] } });
    expect(result).toHaveProperty("people.length", 2);
  });
});
