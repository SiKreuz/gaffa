import { describe, expect } from "vitest";

import { createAttachment } from "#lib/attachment/server/attachment.service.js";
import { addEntry } from "#lib/finance/server/ledger.service.js";
import { updateHospitality } from "#lib/hospitality/server/hospitality.service.js";
import { inDays } from "#lib/server/crewTesting.js";
import { actor, buildExpenseInput } from "#lib/server/financeTesting.js";
import { invoiceFile } from "#lib/server/invoiceTesting.js";
import { test } from "#lib/server/routeTesting.js";
import { buildHospitalityInput, buildSongInput, buildTechInput } from "#lib/server/testing.js";
import { createSong, updateSetlist } from "#lib/song/server/song.service.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { load } from "./+page.server";

describe("gig page", () => {
  test("shows crew their gig with the buyout, without contracts or others' entries", async ({
    db,
    root,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const [member, crew] = [await insertMember("finance"), await insertCrew()];
    await updateTech(db, id, buildTechInput({ soundEngineers: [crew.id] }));
    await updateHospitality(db, id, buildHospitalityInput({ buyout: 20 }));
    for (const kind of ["contract", "invoice", "rider"] as const) {
      const file = { file: invoiceFile(), kind, uploadedById: null };
      await createAttachment(db, root, { gigId: id }, file);
    }
    for (const heldById of [member.id, crew.id]) {
      const input = buildExpenseInput({ heldById });
      await addEntry(db, root, { gigId: id, actor: actor(member.id) }, input);
    }

    const elsewhere = { gigId: (await insertGig()).id, actor: actor(member.id) };
    await addEntry(db, root, elsewhere, buildExpenseInput({ heldById: crew.id }));

    const { result } = await visit({ route: "/gigs/[id]", params: { id }, as: crew.id }, load);

    expect(result).toMatchObject({
      view: "crew",
      gig: { id, hospitality: { buyout: 20 } },
      files: [{ kind: "rider" }],
      entries: [{ heldBy: { id: crew.id } }],
    });
    expect(result).not.toHaveProperty("settings");
  });

  test("shows crew the setlist without the band's other songs and notes", async ({
    db,
    visit,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineers: [crew.id] }));
    const [played, other] = [buildSongInput(), buildSongInput()];
    const songId = await createSong(db, played);
    await createSong(db, other);
    await updateSetlist(db, id, { entries: [{ kind: "song", songId }] });

    const { result } = await visit({ route: "/gigs/[id]", params: { id }, as: crew.id }, load);

    const { title, durationSec } = played;
    expect(result).toMatchObject({ setlist: [{ kind: "song", songId, title, durationSec }] });
    expect(result).not.toHaveProperty("songs");
  });

  test("shows a member the whole gig, but the checklist and crew only to booking", async ({
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const crew = await insertCrew();
    const [viewer, booking] = [await insertMember(), await insertMember("booking")];
    const open = (as: typeof viewer.id) => visit({ route: "/gigs/[id]", params: { id }, as }, load);

    const [asViewer, asBooking] = [await open(viewer.id), await open(booking.id)];

    expect(asViewer.result).toMatchObject({
      view: "band",
      gig: { id },
      checklist: null,
      crew: [],
      crewReplies: [],
      setlistSources: [],
    });
    expect(asBooking.result).toMatchObject({
      view: "band",
      gig: { id },
      crew: [{ id: crew.id }],
      crewReplies: [{ id: crew.id, answer: null }],
    });
    expect(asBooking.result).not.toMatchObject({ checklist: null });
  });
});
