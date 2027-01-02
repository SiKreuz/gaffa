import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { createAttachment } from "#lib/attachment/server/attachment.service.js";
import { updateDeal } from "#lib/deal/server/deal.service.js";
import { setEngineerShare } from "#lib/finance/server/engineerShare.service.js";
import { addEntry } from "#lib/finance/server/ledger.service.js";
import { settle } from "#lib/finance/server/settle.service.js";
import { updateBasics } from "#lib/gig/server/gig.service.js";
import { updateLineup } from "#lib/gig/server/lineup.service.js";
import { answerGig } from "#lib/gig/server/rsvp.service.js";
import { updateHospitality } from "#lib/hospitality/server/hospitality.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import { buildSupportActInput, insertAct } from "#lib/server/actTesting.js";
import { currentDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import {
  actor,
  buildExpenseInput,
  buildIncomeInput,
  putOnTour,
  receiptFile,
} from "#lib/server/financeTesting.js";
import { invoiceFile } from "#lib/server/invoiceTesting.js";
import { test } from "#lib/server/routeTesting.js";
import {
  buildCarInput,
  buildDealInput,
  buildGigBasicsInput,
  buildHospitalityInput,
  buildTechInput,
  buildTravelInput,
} from "#lib/server/testing.js";
import { updateFinanceSettings } from "#lib/settings/server/settings.service.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { load } from "./+page.server";
import { load as loadDaySheet } from "./daysheet/+page.server";

const secret = () => faker.string.uuid();
const played = {
  status: "confirmed",
  date: currentDay().subtract({ days: 3 }).toString(),
} as const;

const noCut = { bandCutPercent: 0, engineerMinimum: 0, engineerBeforeCut: false };

async function mix(db: Db, gigId: GigId, engineerId: UserId) {
  await updateTech(db, gigId, buildTechInput({ soundEngineers: [engineerId] }));
}

async function mixForFixedShare(db: Db, gigId: GigId, userId: UserId, amount: number) {
  await mix(db, gigId, userId);
  await setEngineerShare(db, { gigId, userId, amount });
}

async function addPapers(db: Db, root: string, gigId: GigId, fileName: string) {
  for (const kind of ["contract", "invoice"] as const) {
    const file = { file: invoiceFile(fileName), kind, uploadedById: null };
    await createAttachment(db, root, { gigId }, file);
  }
}

async function useCar(db: Db, gigId: GigId) {
  const carId = await createCar(db, buildCarInput({ consumption: 7.77, ratePerKm: 0.4321 }));
  await updateTravel(db, gigId, buildTravelInput({ carIds: [carId], distanceKm: 100 }));
}

describe("the money on the crew page", () => {
  test("shows what the share comes from, but no one else's entries, papers or car rates", async ({
    db,
    root,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id } = await insertGig(played);
    const [member, crew] = [await insertMember("finance"), await insertCrew()];
    await mix(db, id, crew.id);
    await answerGig(db, { gigId: id, userId: member.id, answer: "yes" });
    await updateFinanceSettings(db, noCut);
    const dealNotes = secret();
    await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: 700, dealNotes }));
    await useCar(db, id);
    const hidden = { note: secret(), receipt: `${secret()}.jpg`, contract: `${secret()}.pdf` };
    const books = { gigId: id, actor: actor(member.id) };
    await addEntry(db, root, books, buildIncomeInput(800));
    const expense = buildExpenseInput({ amount: 200, heldById: member.id, note: hidden.note });
    await addEntry(db, root, books, { ...expense, receipt: receiptFile(hidden.receipt) });
    await addPapers(db, root, id, hidden.contract);

    const { result } = await visit({ route: "/gigs/[id]", params: { id }, as: crew.id }, load);

    expect(result).toMatchObject({
      gig: { deal: { fee: 700, dealNotes } },
      entries: [],
      files: [],
      settlement: {
        comparison: {
          lines: [
            { key: "fee", actual: 800 },
            { key: "travel", actual: -200 },
          ],
        },
        split: { kind: "preview", profit: 600, units: 2, own: { amount: 300 } },
      },
    });
    const sent = JSON.stringify(result);
    for (const text of Object.values(hidden)) {
      expect(sent).not.toContain(text);
    }
    expect(sent).not.toMatch(
      /"(?:heldBy|person|shares|consumption|ratePerKm|electricityPrice|petrolPrice)"/u,
    );
  });

  test("keeps the other shares of a settled gig back", async ({
    db,
    root,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id } = await insertGig(played);
    const [lena, jonas, crew] = [
      await insertMember("finance"),
      await insertMember(),
      await insertCrew(),
    ];
    await mix(db, id, crew.id);
    await updateFinanceSettings(db, { ...noCut, bandCutPercent: 10, engineerMinimum: 500 });
    await addEntry(db, root, { gigId: id, actor: actor(lena.id) }, buildIncomeInput(1000));
    const userIds = [lena.id, jonas.id, crew.id];
    await settle(db, { gigId: id }, { by: lena.id, played: [{ gigId: id, userIds }] });

    const { result } = await visit({ route: "/gigs/[id]", params: { id }, as: crew.id }, load);

    const split = { kind: "settled", profit: 1000, bandCut: 100, own: { amount: 500 } };
    expect(result).toMatchObject({ settlement: { split } });
    const sent = JSON.stringify(result);
    expect(sent).not.toMatch(/:200[,}]/u);
    expect(sent).not.toMatch(/"(?:shares|person|paidAt|by)"/u);
  });

  test("gives each of two engineers only their own share and agreed amount", async ({
    db,
    root,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id } = await insertGig(played);
    const [member, automatic, fixed] = [
      await insertMember("finance"),
      await insertCrew(),
      await insertCrew(),
    ];
    await mix(db, id, automatic.id);
    await addGigEngineer(db, id, fixed.id, 234.56);
    await answerGig(db, { gigId: id, userId: member.id, answer: "yes" });
    await updateFinanceSettings(db, { ...noCut, engineerMinimum: 456.78 });
    await addEntry(db, root, { gigId: id, actor: actor(member.id) }, buildIncomeInput(1034.56));
    const view = async (as: UserId) => {
      const { result } = await visit({ route: "/gigs/[id]", params: { id }, as }, load);
      return result;
    };

    const previews = [await view(automatic.id), await view(fixed.id)];
    const userIds = [member.id, automatic.id, fixed.id];
    await settle(db, { gigId: id }, { by: member.id, played: [{ gigId: id, userIds }] });
    const settled = [await view(automatic.id), await view(fixed.id)];

    expect(previews).toMatchObject([
      { settlement: { split: { kind: "preview", own: { amount: 456.78, fixed: null } } } },
      { settlement: { split: { kind: "preview", own: { amount: 234.56, fixed: 234.56 } } } },
    ]);
    expect(settled).toMatchObject([
      { settlement: { split: { kind: "settled", own: { amount: 456.78, fixed: null } } } },
      { settlement: { split: { kind: "settled", own: { amount: 234.56, fixed: 234.56 } } } },
    ]);
    const [toAutomatic, toFixed] = [
      JSON.stringify([previews[0], settled[0]]),
      JSON.stringify([previews[1], settled[1]]),
    ];
    expect(toAutomatic).not.toContain("234.56");
    expect(toFixed).not.toContain("456.78");
    expect(toAutomatic + toFixed).not.toMatch(/"(?:engineerShares|engineers|shares|share)"/u);
    expect(JSON.stringify(previews[0]?.settlement)).not.toContain(fixed.id);
    expect(JSON.stringify(settled[0]?.settlement)).not.toContain(fixed.id);
  });

  test("gives the totals of a tour without naming the gigs someone else mixes", async ({
    db,
    root,
    visit,
    insertGig,
    insertVenue,
    insertMember,
    insertCrew,
  }) => {
    const venue = await insertVenue({ name: secret(), city: secret() });
    const mixed = await insertGig(played);
    const foreign = await insertGig({ ...played, title: secret() });
    const [member, crew, engineer] = [
      await insertMember("finance"),
      await insertCrew(),
      await insertCrew(),
    ];
    const tourId = await putOnTour(db, [mixed, foreign]);
    await updateBasics(
      db,
      foreign.id,
      buildGigBasicsInput({ ...played, title: foreign.title, venueId: venue.id, tourId }),
    );
    await mix(db, mixed.id, crew.id);
    await mixForFixedShare(db, foreign.id, engineer.id, 123.45);
    await updateFinanceSettings(db, noCut);
    const [note, by] = [secret(), actor(member.id)];
    await addEntry(db, root, { gigId: mixed.id, actor: by }, buildIncomeInput(500));
    await addEntry(db, root, { gigId: foreign.id, actor: by }, buildIncomeInput(345.67));
    await addEntry(db, root, { tourId, actor: by }, buildExpenseInput({ amount: 45.67, note }));

    const target = { route: "/gigs/[id]", params: { id: mixed.id }, as: crew.id } as const;
    const { result } = await visit(target, load);

    expect(result).toMatchObject({
      settlement: {
        comparison: { result: { actual: 500 } },
        tour: { result: { actual: 800 } },
        split: {
          kind: "preview",
          profit: 800,
          units: 1,
          own: { amount: 676.55, othersFirst: true },
        },
      },
    });
    const sent = JSON.stringify(result);
    for (const text of [
      foreign.id,
      foreign.title,
      engineer.id,
      "123.45",
      venue.name,
      venue.city,
      tourId,
      note,
    ]) {
      expect(sent).not.toContain(text);
    }
    expect(sent).not.toMatch(/:-?3?45\.67/u);
  });

  test("never reaches the day sheet, for the band either", async ({
    db,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id } = await insertGig(played);
    const [member, crew] = [await insertMember("admin"), await insertCrew()];
    const act = await insertAct(db);
    await mix(db, id, crew.id);
    await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: 7777.77 }));
    await updateHospitality(db, id, buildHospitalityInput({ buyout: 8888.88 }));
    await updateLineup(db, id, [buildSupportActInput({ actId: act.id, fee: 9999.99 })]);

    const sheets = [];
    for (const as of [member.id, crew.id]) {
      const target = { route: "/gigs/[id]/daysheet", params: { id }, as } as const;
      const { result } = await visit(target, loadDaySheet);
      sheets.push(result);
    }

    const sent = JSON.stringify(sheets);
    expect(sent).toContain(act.id);
    expect(sent).not.toMatch(/7777\.77|8888\.88|9999\.99/u);
  });
});
