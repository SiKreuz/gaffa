import { assert, describe, expect, test } from "vitest";

import { buildChecklistItem } from "#lib/testing/checklistFixtures.js";
import {
  buildCar,
  buildGigAccommodation,
  buildGigContact,
  buildGigDeal,
  buildGigDetail,
  buildGigTech,
  buildGigTravel,
  buildTimetableEntry,
} from "#lib/testing/fixtures.js";

import {
  applies,
  checkDone,
  checklistFacts,
  checkSectionFromHash,
  checkTarget,
  derivedHint,
  kindOf,
  nextOpen,
  progress,
  resolveChecklist,
  rowDetails,
} from "./checks";
import type { ChecklistFacts } from "./checks";

const open: ChecklistFacts = {
  dealSpecified: false,
  dealType: "fixedFee",
  invoiceStatus: "open",
  gemaReported: false,
  hasHouseContact: false,
  hasSoundEngineer: false,
  hasGetIn: false,
  hasShowStart: false,
  songCount: 0,
  hasAccommodation: false,
  carCount: 0,
};

describe("checklistFacts", () => {
  test("reads the facts from the gig", () => {
    const gig = buildGigDetail({
      timetable: [
        buildTimetableEntry({ kind: "getin", start: "16:00" }),
        buildTimetableEntry({ kind: "show", start: "" }),
      ],
      contacts: [buildGigContact({ roles: ["booker", "tech"] })],
      tech: buildGigTech({ houseEngineer: true }),
      deal: buildGigDeal({
        dealType: "fixedFee",
        fee: 500,
        invoiceStatus: "paid",
        gemaReported: true,
      }),
      accommodation: buildGigAccommodation({ accommodationType: "none" }),
      travel: buildGigTravel({ cars: [buildCar(), buildCar()] }),
    });

    const facts = checklistFacts(gig, 3);

    expect(facts).toStrictEqual({
      dealSpecified: true,
      dealType: "fixedFee",
      invoiceStatus: "paid",
      gemaReported: true,
      hasHouseContact: true,
      hasSoundEngineer: true,
      hasGetIn: true,
      hasShowStart: false,
      songCount: 3,
      hasAccommodation: true,
      carCount: 2,
    });
  });

  test("finds no house contact or sound engineer on a bare gig", () => {
    const gig = buildGigDetail({
      contacts: [buildGigContact({ roles: ["booker"] })],
      tech: buildGigTech({ soundEngineer: null, houseEngineer: false }),
    });

    const facts = checklistFacts(gig, 0);

    expect(facts).toMatchObject({ hasHouseContact: false, hasSoundEngineer: false });
  });

  test.for([
    { roles: ["tech"], expected: true },
    { roles: ["booker", "onSite"], expected: false },
  ] as const)("decides the house contact from the roles $roles", ({ roles, expected }) => {
    const gig = buildGigDetail({ contacts: [buildGigContact({ roles: [...roles] })] });

    const facts = checklistFacts(gig, 0);

    expect(facts.hasHouseContact).toBe(expected);
  });
});

describe("kindOf", () => {
  test.for([
    { check: null, expected: "manual" },
    { check: "deal", expected: "derived" },
    { check: "houseContact", expected: "derived" },
    { check: "soundEngineer", expected: "derived" },
    { check: "times", expected: "derived" },
    { check: "setlist", expected: "derived" },
    { check: "accommodation", expected: "derived" },
    { check: "travel", expected: "derived" },
    { check: "invoice", expected: "linked" },
    { check: "rentPaid", expected: "linked" },
    { check: "gema", expected: "linked" },
  ] as const)("treats $check as $expected", ({ check, expected }) => {
    expect(kindOf(check)).toBe(expected);
  });
});

describe("checkDone", () => {
  test.for([
    { check: "deal", facts: { dealSpecified: true } },
    { check: "houseContact", facts: { hasHouseContact: true } },
    { check: "soundEngineer", facts: { hasSoundEngineer: true } },
    { check: "times", facts: { hasGetIn: true, hasShowStart: true } },
    { check: "setlist", facts: { songCount: 1 } },
    { check: "accommodation", facts: { hasAccommodation: true } },
    { check: "travel", facts: { carCount: 1 } },
    { check: "invoice", facts: { invoiceStatus: "invoiced" } },
    { check: "invoice", facts: { invoiceStatus: "paid" } },
    { check: "rentPaid", facts: { invoiceStatus: "paid" } },
    { check: "gema", facts: { gemaReported: true } },
  ] as const)("ticks $check once the gig has $facts", ({ check, facts }) => {
    expect(checkDone(check, open)).toBe(false);
    expect(checkDone(check, { ...open, ...facts })).toBe(true);
  });

  test("leaves times open with only a get-in", () => {
    expect(checkDone("times", { ...open, hasGetIn: true })).toBe(false);
  });

  test("leaves the rent open while the invoice is only issued", () => {
    expect(checkDone("rentPaid", { ...open, invoiceStatus: "invoiced" })).toBe(false);
  });
});

describe("applies", () => {
  test.for([
    { check: "invoice", dealType: "fixedFee", expected: true },
    { check: "invoice", dealType: "donation", expected: true },
    { check: "invoice", dealType: "doorDeal", expected: false },
    { check: "invoice", dealType: "versus", expected: false },
    { check: "invoice", dealType: "venueRental", expected: false },
    { check: "invoice", dealType: "unpaid", expected: false },
    { check: "rentPaid", dealType: "venueRental", expected: true },
    { check: "rentPaid", dealType: "fixedFee", expected: false },
    { check: "gema", dealType: "unpaid", expected: true },
    { check: null, dealType: "unpaid", expected: true },
  ] as const)("shows $check on a $dealType gig: $expected", ({ check, dealType, expected }) => {
    expect(applies(check, { ...open, dealType })).toBe(expected);
  });
});

describe("resolveChecklist", () => {
  test("takes the done state of manual items as stored and computes the others", () => {
    const manual = buildChecklistItem({ check: null, done: true });
    const linked = buildChecklistItem({ check: "gema", done: false });
    const derived = buildChecklistItem({ check: "travel", done: false });

    const resolved = resolveChecklist([manual, linked, derived], { ...open, gemaReported: true });

    expect(resolved.map(({ kind, done }) => ({ kind, done }))).toStrictEqual([
      { kind: "manual", done: true },
      { kind: "linked", done: true },
      { kind: "derived", done: false },
    ]);
  });

  test("drops items that don't apply", () => {
    const invoice = buildChecklistItem({ check: "invoice" });

    const resolved = resolveChecklist([invoice], { ...open, dealType: "unpaid" });

    expect(resolved).toStrictEqual([]);
  });
});

describe("progress", () => {
  test("counts done and total items", () => {
    const items = [{ done: true }, { done: false }, { done: true }];

    expect(progress(items)).toStrictEqual({ done: 2, total: 3 });
  });
});

describe("nextOpen", () => {
  test("picks the open item due first, skipping items without a due date", () => {
    const undated = { label: "undated", done: false, dueOffsetDays: null };
    const done = { label: "done", done: true, dueOffsetDays: -30 };
    const later = { label: "later", done: false, dueOffsetDays: -3 };
    const first = { label: "first", done: false, dueOffsetDays: -14 };

    const next = nextOpen([undated, done, later, first]);

    expect(next?.label).toBe("first");
  });

  test("returns undefined when nothing dated is open", () => {
    expect(nextOpen([{ done: true, dueOffsetDays: -3 }])).toBeUndefined();
  });
});

describe("derivedHint", () => {
  test.for([
    { check: "deal", facts: {}, expected: "dealIncomplete" },
    { check: "houseContact", facts: {}, expected: "noTechContact" },
    { check: "soundEngineer", facts: {}, expected: "noSoundEngineer" },
    { check: "times", facts: {}, expected: "getInAndShowMissing" },
    { check: "times", facts: { hasGetIn: true }, expected: "showMissing" },
    { check: "times", facts: { hasShowStart: true }, expected: "getInMissing" },
    { check: "setlist", facts: {}, expected: "noSongs" },
    { check: "accommodation", facts: {}, expected: "noAccommodation" },
    { check: "travel", facts: {}, expected: "noCar" },
    { check: "gema", facts: {}, expected: null },
  ] as const)("explains an open $check check as $expected", ({ check, facts, expected }) => {
    expect(derivedHint(check, { ...open, ...facts })).toBe(expected);
  });
});

describe("rowDetails", () => {
  test("names who ticked a done manual item", () => {
    const [item] = resolveChecklist([buildChecklistItem({ done: true, doneBy: "Max" })], open);
    assert(item);

    expect(rowDetails(item, open)).toStrictEqual({ doneBy: "Max", effect: null, link: null });
  });

  test.for([
    { check: "invoice", dealType: "fixedFee" },
    { check: "rentPaid", dealType: "venueRental" },
    { check: "gema", dealType: "fixedFee" },
  ] as const)("tells what ticking the linked $check item sets", ({ check, dealType }) => {
    const [item] = resolveChecklist([buildChecklistItem({ check })], { ...open, dealType });
    assert(item);

    expect(rowDetails(item, open)).toStrictEqual({ doneBy: null, effect: check, link: null });
  });

  test("links an open derived item to the section that resolves it", () => {
    const [item] = resolveChecklist([buildChecklistItem({ check: "travel" })], open);
    assert(item);

    expect(rowDetails(item, open)).toStrictEqual({
      doneBy: null,
      effect: null,
      link: { hint: "noCar", section: "travel" },
    });
  });

  test("shows nothing for a done derived item", () => {
    const facts = { ...open, carCount: 1 };
    const [item] = resolveChecklist([buildChecklistItem({ check: "travel" })], facts);
    assert(item);

    expect(rowDetails(item, facts)).toStrictEqual({ doneBy: null, effect: null, link: null });
  });
});

describe("checkTarget", () => {
  test.for([
    { check: "deal", expected: "deal" },
    { check: "houseContact", expected: "contacts" },
    { check: "soundEngineer", expected: "tech" },
    { check: "times", expected: "timetable" },
    { check: "setlist", expected: "setlist" },
    { check: "accommodation", expected: "accommodation" },
    { check: "travel", expected: "travel" },
    { check: "gema", expected: null },
  ] as const)("links $check to the section $expected", ({ check, expected }) => {
    expect(checkTarget(check)).toBe(expected);
  });
});

describe("checkSectionFromHash", () => {
  test.for([
    { hash: "#accommodation", expected: "accommodation" },
    { hash: "#travel", expected: "travel" },
    { hash: "#checklist", expected: null },
    { hash: "", expected: null },
  ])("reads $hash as $expected", ({ hash, expected }) => {
    const section = checkSectionFromHash(hash);

    expect(section).toBe(expected);
  });
});
