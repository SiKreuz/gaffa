import { describe, expect, test } from "vitest";

import { buildSettlement, buildShare } from "#lib/testing/financeFixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { previewSplit, settledSplit } from "./crewSettlement";

const [lena, jonas, tobi, mara] = [fakeId("user"), fakeId("user"), fakeId("user"), fakeId("user")];
const played = [lena, jonas, tobi];
const mixed = { id: fakeId("gig"), engineers: [{ id: tobi, share: null }], played };
const other = { id: fakeId("gig"), engineers: [], played: [lena, jonas] };
const fixedForTobi = { ...mixed, engineers: [{ id: tobi, share: 150 }] };
const mixedByMara = (share: number | null) => ({
  id: fakeId("gig"),
  engineers: [{ id: mara, share }],
  played: [lena, mara],
});
const rule = { cutPercent: 10, minimum: 0, engineerFirst: false };

const shareOf = (id: typeof tobi, amount: number) =>
  buildShare({ person: { id, name: "" }, amount });

describe("previewSplit", () => {
  test("shows the own share with the number of units it is worked out from", () => {
    const split = previewSplit({ profit: 1000, gigs: [mixed, other] }, rule, tobi);

    expect(split).toStrictEqual({
      kind: "preview",
      profit: 1000,
      bandCut: 100,
      cutPercent: 10,
      cutAfterEngineer: false,
      units: 5,
      shortfall: 0,
      own: { amount: 180, units: 1, mixed: 1, minimum: null, fixed: null, othersFirst: false },
    });
  });

  test("says when the minimum decides the own share", () => {
    const split = previewSplit(
      { profit: 300, gigs: [mixed, { ...mixed, id: fakeId("gig") }] },
      { ...rule, minimum: 150 },
      tobi,
    );

    expect(split).toMatchObject({
      units: 6,
      own: { amount: 300, units: 2, mixed: 2, minimum: 150 },
    });
  });

  test("leaves a fixed share out of the units", () => {
    const gigs = [{ ...mixed, engineers: [{ id: tobi, share: 200 }] }];

    const split = previewSplit({ profit: 1000, gigs }, rule, tobi);

    expect(split).toMatchObject({ units: 2, own: { amount: 200, units: 0, fixed: 200 } });
  });

  test("names an agreed amount of 0", () => {
    const gigs = [{ ...mixed, engineers: [{ id: tobi, share: 0 }] }];
    const settlement = buildSettlement({ shares: [shareOf(tobi, 0)] });

    const preview = previewSplit({ profit: 1000, gigs }, rule, tobi);
    const settled = settledSplit(settlement, { profit: 1000, gigs }, tobi);

    expect(preview.own).toMatchObject({ amount: 0, units: 0, fixed: 0 });
    expect(settled.own).toMatchObject({ amount: 0, fixed: 0 });
  });

  test("doesn't call an automatic share of 0 agreed", () => {
    const settlement = buildSettlement({ shares: [shareOf(tobi, 0)] });

    const settled = settledSplit(settlement, { profit: 0, gigs: [mixed] }, tobi);

    expect(settled.own).toMatchObject({ amount: 0, fixed: null });
  });

  test.for([
    { gigs: [mixed], cutAfterEngineer: true },
    { gigs: [other], cutAfterEngineer: false },
  ])("pays the engineer before the band cut: $cutAfterEngineer", ({ gigs, cutAfterEngineer }) => {
    const split = previewSplit({ profit: 900, gigs }, { ...rule, engineerFirst: true }, tobi);

    expect(split).toMatchObject({ cutAfterEngineer });
  });

  test("keeps the amount agreed with another engineer of the gig out of the own share", () => {
    const engineers = [
      { id: mara, share: 234.56 },
      { id: tobi, share: null },
    ];
    const gigs = [{ ...mixed, engineers, played: [lena, mara, tobi] }];

    const split = previewSplit({ profit: 1034.56, gigs }, { ...rule, cutPercent: 0 }, tobi);

    expect(split).toStrictEqual({
      kind: "preview",
      profit: 1034.56,
      bandCut: 0,
      cutPercent: 0,
      cutAfterEngineer: false,
      units: 2,
      shortfall: 0,
      own: { amount: 400, units: 1, mixed: 1, minimum: null, fixed: null, othersFirst: true },
    });
  });

  test.for([
    { how: "a fixed amount", share: 200, changes: {} },
    { how: "a fixed amount before the band cut", share: 200, changes: { engineerFirst: true } },
    { how: "a minimum", share: null, changes: { minimum: 80 } },
  ])("says that $how for someone else comes off before the split", ({ share, changes }) => {
    const gigs = [mixed, { ...other, played }, mixedByMara(share)];

    const split = previewSplit({ profit: 500, gigs }, { ...rule, ...changes }, tobi);

    expect(split.own).toMatchObject({ minimum: null, othersFirst: true });
  });

  test.for([
    { how: "nobody has one", own: mixed, share: null, minimum: 0 },
    { how: "the own minimum decides", own: mixed, share: 200, minimum: 300 },
    { how: "the own share is fixed", own: fixedForTobi, share: 200, minimum: 0 },
  ])("doesn't mention amounts for others when $how", ({ own, share, minimum }) => {
    const gigs = [own, mixedByMara(share)];

    const split = previewSplit({ profit: 500, gigs }, { ...rule, minimum }, tobi);

    expect(split.own).toMatchObject({ othersFirst: false });
  });

  test("has no own share for someone who didn't mix", () => {
    const split = previewSplit({ profit: 900, gigs: [other] }, rule, tobi);

    expect(split.own).toBeNull();
  });
});

describe("settledSplit", () => {
  test("names what the band account covers, before and after settling", () => {
    const pool = { profit: 100, gigs: [mixed] };
    const settlement = buildSettlement({ bandCut: 0, shares: [shareOf(tobi, 150)] });

    const preview = previewSplit(pool, { ...rule, cutPercent: 0, minimum: 150 }, tobi);
    const settled = settledSplit(settlement, pool, tobi);

    expect(preview.shortfall).toBe(50);
    expect(settled.shortfall).toBe(50);
  });

  test("leaves out an agreed amount that is less than the stored share", () => {
    const settlement = buildSettlement({ shares: [shareOf(tobi, 200)] });
    const gigs = [{ ...mixed, engineers: [{ id: tobi, share: 100 }] }, mixed];

    const split = settledSplit(settlement, { profit: 900, gigs }, tobi);

    expect(split.own).toMatchObject({ amount: 200, fixed: null });
  });

  test("compares the agreed amount with the stored share in cents", () => {
    const settlement = buildSettlement({ shares: [shareOf(tobi, 0.3)] });
    const gigs = [0.1, 0.2].map((share) => ({
      ...mixed,
      id: fakeId("gig"),
      engineers: [{ id: tobi, share }],
    }));

    const split = settledSplit(settlement, { profit: 900, gigs }, tobi);

    expect(split.own).toMatchObject({ amount: 0.3, fixed: 0.3 });
  });

  test("leaves out an agreed amount that is more than the stored share", () => {
    const settlement = buildSettlement({ shares: [shareOf(tobi, 250)] });
    const agreed = { ...mixed, engineers: [{ id: tobi, share: 250 }] };
    const gigs = [agreed, { ...agreed, id: fakeId("gig") }];

    const split = settledSplit(settlement, { profit: 900, gigs }, tobi);

    expect(split.own).toMatchObject({ amount: 250, fixed: null });
  });

  test("compares each engineer's agreed amount with their own stored share", () => {
    const settlement = buildSettlement({ shares: [shareOf(mara, 250), shareOf(tobi, 200)] });
    const engineers = [
      { id: mara, share: 300 },
      { id: tobi, share: 200 },
    ];
    const pool = { profit: 900, gigs: [{ ...mixed, engineers }] };

    const [maras, tobis] = [mara, tobi].map((id) => settledSplit(settlement, pool, id).own);

    expect(maras).toMatchObject({ amount: 250, fixed: null });
    expect(tobis).toMatchObject({ amount: 200, fixed: 200 });
  });

  test("shows the stored amounts and only the own share", () => {
    const shares = [shareOf(lena, 411.11), shareOf(tobi, 222.22)];
    const settlement = buildSettlement({ bandCut: 99.99, shares });

    const split = settledSplit(settlement, { profit: 733.32, gigs: [mixed] }, tobi);

    expect(split).toStrictEqual({
      kind: "settled",
      at: settlement.at,
      profit: 733.32,
      bandCut: 99.99,
      shortfall: 0,
      own: { amount: 222.22, fixed: null, toInvoice: true },
    });
  });

  const paidAt = new Date("2026-12-01T12:00:00Z");

  test.for([
    { state: "open", own: {}, toInvoice: true },
    { state: "on an invoice", own: { invoiced: true }, toInvoice: false },
    { state: "paid", own: { paidAt }, toInvoice: false },
    { state: "0", own: { amount: 0 }, toInvoice: false },
  ])("says whether a share that is $state still needs an invoice", ({ own, toInvoice }) => {
    const shares = [shareOf(lena, 100), { ...shareOf(tobi, 100), ...own }];

    const split = settledSplit(buildSettlement({ shares }), { profit: 200, gigs: [mixed] }, tobi);

    expect(split.own).toMatchObject({ toInvoice });
  });

  test("names the amount agreed beforehand", () => {
    const settlement = buildSettlement({ shares: [shareOf(tobi, 250)] });
    const gigs = [{ ...mixed, engineers: [{ id: tobi, share: 250 }] }];

    const split = settledSplit(settlement, { profit: 900, gigs }, tobi);

    expect(split.own).toMatchObject({ amount: 250, fixed: 250 });
  });

  test("leaves out the amount agreed with another engineer of the gig", () => {
    const settlement = buildSettlement({ shares: [shareOf(mara, 250), shareOf(tobi, 300)] });
    const engineers = [
      { id: mara, share: 250 },
      { id: tobi, share: null },
    ];

    const split = settledSplit(settlement, { profit: 900, gigs: [{ ...mixed, engineers }] }, tobi);

    expect(split.own).toMatchObject({ amount: 300, fixed: null });
  });

  test("adds up the shares two merged entries left behind", () => {
    const settlement = buildSettlement({ shares: [shareOf(tobi, 0.1), shareOf(tobi, 0.2)] });

    const split = settledSplit(settlement, { profit: 1, gigs: [mixed] }, tobi);

    expect(split.own?.amount).toBe(0.3);
  });

  test("has no own share when none was stored", () => {
    const settlement = buildSettlement({ shares: [shareOf(lena, 100)] });

    const split = settledSplit(settlement, { profit: 100, gigs: [mixed] }, tobi);

    expect(split.own).toBeNull();
  });
});
