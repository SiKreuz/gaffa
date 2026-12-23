import { describe, expect, test } from "vitest";

import { buildDealTerms as terms } from "#lib/testing/inputs.js";

import { estimate } from "./deal";

describe("estimate", () => {
  test("pays the fixed fee", () => {
    expect(estimate(terms({ fee: 500 }), 100, 4)).toMatchObject({
      income: 500,
      net: 400,
      perPerson: 100,
    });
  });

  test("uses the presale price for ticket revenue, falling back to the door price", () => {
    expect(
      estimate(terms({ ticketPresale: 10, ticketDoor: 12, expectedAttendance: 50 }), null, 4),
    ).toMatchObject({ revenue: 500 });
    expect(estimate(terms({ ticketDoor: 12, expectedAttendance: 50 }), null, 4)).toMatchObject({
      revenue: 600,
    });
  });

  test("pays the door percentage after costs", () => {
    const deal = terms({
      dealType: "doorDeal",
      doorPercent: 70,
      costs: 200,
      ticketPresale: 10,
      expectedAttendance: 100,
    });

    expect(estimate(deal, 0, 4)).toMatchObject({ income: 560 });
  });

  test("never pays a negative door share", () => {
    const deal = terms({
      dealType: "doorDeal",
      doorPercent: 70,
      costs: 500,
      ticketPresale: 10,
      expectedAttendance: 10,
    });

    expect(estimate(deal, 0, 4)).toMatchObject({ income: 0 });
  });

  test("computes the attendance needed to cover costs and travel on a door deal", () => {
    const deal = terms({ dealType: "doorDeal", doorPercent: 50, costs: 100, ticketPresale: 10 });

    expect(estimate(deal, 100, 4)).toMatchObject({
      income: null,
      breakEven: { tickets: 30, covers: "costsAndTravel" },
    });
  });

  test.for([
    ["door deal", { dealType: "doorDeal", doorPercent: 50, costs: 100, ticketPresale: 10 }, 10],
    ["rental", { dealType: "venueRental", rent: 400, costs: 100, ticketPresale: 15 }, 34],
  ] as const)("covers only the costs of a %s while travel is unknown", ([, deal, tickets]) => {
    const result = estimate(terms(deal), null, 4);

    expect(result.breakEven).toStrictEqual({ tickets, covers: "costs" });
  });

  test("needs no extra ticket for a floating-point remainder", () => {
    const deal = terms({ dealType: "doorDeal", doorPercent: 29, costs: null, ticketPresale: 10 });
    const result = estimate(deal, 145, 4);

    expect(result.breakEven).toStrictEqual({ tickets: 50, covers: "costsAndTravel" });
  });

  test.for([
    ["unknown", null],
    ["free", 0],
  ] as const)("has no break-even when nothing is to cover and travel is %s", ([, travel]) => {
    const deal = terms({ dealType: "doorDeal", doorPercent: 70, costs: null, ticketPresale: 10 });

    expect(estimate(deal, travel, 4).breakEven).toBeNull();
  });

  test("pays whichever is higher on a versus deal", () => {
    const deal = terms({
      dealType: "versus",
      fee: 300,
      doorPercent: 80,
      ticketPresale: 10,
      expectedAttendance: 20,
    });

    expect(estimate(deal, 0, 4)).toMatchObject({
      income: 300,
      breakEven: { tickets: 38, covers: "guarantee" },
    });
    expect(estimate({ ...deal, expectedAttendance: 100 }, 0, 4)).toMatchObject({ income: 800 });
  });

  test("keeps the ticket revenue minus rent and costs on a rental", () => {
    const deal = terms({
      dealType: "venueRental",
      rent: 400,
      costs: 100,
      ticketPresale: 15,
      expectedAttendance: 60,
    });

    expect(estimate(deal, 50, 4)).toMatchObject({
      income: 400,
      net: 350,
      breakEven: { tickets: 37, covers: "costsAndTravel" },
    });
  });

  test("counts a hat collection without an expected amount as zero", () => {
    expect(estimate(terms({ dealType: "donation" }), 20, 4)).toMatchObject({
      income: 0,
      net: -20,
    });
  });

  test("counts an expected hat collection as income and unpaid gigs as zero", () => {
    expect(estimate(terms({ dealType: "donation", fee: 120 }), 20, 4)).toMatchObject({ net: 100 });
    expect(estimate(terms({ dealType: "unpaid", fee: 120 }), 20, 4)).toMatchObject({
      income: 0,
      net: -20,
    });
  });

  test("pays the support fees out of the net like travel", () => {
    expect(estimate(terms({ fee: 500 }), 100, 4, 150)).toMatchObject({
      income: 500,
      net: 250,
      perPerson: 62.5,
    });
  });

  test("subtracts support fees in cents", () => {
    expect(estimate(terms({ fee: 100.3 }), 0.1, 1, 0.1).net).toBe(100.1);
  });

  test("counts support fees without a known travel cost", () => {
    expect(estimate(terms({ fee: 500 }), null, 2, 99.99).net).toBe(400.01);
  });

  test.for([
    ["door deal", { dealType: "doorDeal", doorPercent: 50, costs: 100, ticketPresale: 10 }, 40],
    ["rental", { dealType: "venueRental", rent: 400, costs: 100, ticketPresale: 15 }, 44],
  ] as const)("covers the support fees in the break-even of a %s", ([, deal, tickets]) => {
    const result = estimate(terms(deal), 100, 4, 50);

    expect(result.breakEven).toStrictEqual({ tickets, covers: "costsTravelAndSupport" });
  });

  test("names the support fees in the break-even while travel is unknown", () => {
    const deal = { dealType: "venueRental", rent: 400, costs: 100, ticketPresale: 15 } as const;

    const result = estimate(terms(deal), null, 4, 50);

    expect(result.breakEven).toStrictEqual({ tickets: 37, covers: "costsAndSupport" });
  });

  test("leaves net open while income is unknown", () => {
    expect(estimate(terms(), 20, 4)).toMatchObject({ income: null, net: null, perPerson: null });
  });
});
