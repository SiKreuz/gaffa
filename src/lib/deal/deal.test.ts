import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { buildDealTerms as terms } from "#lib/testing/inputs.js";

import { dealProfiles, dealSpecified, paymentStatus, paymentSteps, usedDeal } from "./deal";

describe("dealProfiles", () => {
  const unused = {
    fee: null,
    doorPercent: false,
    costs: null,
    rent: false,
    deposit: null,
    ticketPrices: false,
    expectedAttendance: false,
    presaleLinks: false,
    required: [],
  };

  test.for([
    {
      dealType: "fixedFee",
      expected: {
        ...unused,
        fee: "fee",
        deposit: "toUs",
        ticketPrices: true,
        presaleLinks: true,
        required: ["fee"],
        payment: "in",
      },
    },
    {
      dealType: "doorDeal",
      expected: {
        ...unused,
        doorPercent: true,
        costs: "promoter",
        ticketPrices: true,
        expectedAttendance: true,
        presaleLinks: true,
        required: ["doorPercent"],
        payment: "in",
      },
    },
    {
      dealType: "versus",
      expected: {
        ...unused,
        fee: "guarantee",
        doorPercent: true,
        costs: "promoter",
        deposit: "toUs",
        ticketPrices: true,
        expectedAttendance: true,
        presaleLinks: true,
        required: ["fee", "doorPercent"],
        payment: "in",
      },
    },
    {
      dealType: "venueRental",
      expected: {
        ...unused,
        costs: "own",
        rent: true,
        deposit: "toVenue",
        ticketPrices: true,
        expectedAttendance: true,
        presaleLinks: true,
        required: ["rent"],
        payment: "out",
      },
    },
    { dealType: "donation", expected: { ...unused, fee: "hat", payment: "none" } },
    {
      dealType: "unpaid",
      expected: { ...unused, ticketPrices: true, presaleLinks: true, payment: "none" },
    },
  ] as const)("lists what a $dealType deal uses", ({ dealType, expected }) => {
    const profile = dealProfiles[dealType];

    expect(profile).toStrictEqual(expected);
  });
});

describe("paymentSteps", () => {
  test.for([
    { payment: "in", expected: ["open", "invoiced", "paid"] },
    { payment: "out", expected: ["open", "paid"] },
    { payment: "none", expected: ["open"] },
  ] as const)("allows $expected when money goes $payment", ({ payment, expected }) => {
    expect(paymentSteps[payment]).toStrictEqual(expected);
  });
});

describe("usedDeal", () => {
  const filled = {
    dealType: "versus" as const,
    fee: 300,
    doorPercent: 70,
    costs: 100,
    rent: 400,
    deposit: 50,
    ticketPresale: 12,
    ticketDoor: 15,
    expectedAttendance: 80,
    presaleLinks: [{ label: faker.company.name(), url: faker.internet.url() }],
  };

  test("keeps every field the deal type uses", () => {
    const deal = usedDeal(filled);

    expect(deal).toStrictEqual({ ...filled, rent: null });
  });

  test("clears what a hat collection doesn't use", () => {
    const deal = usedDeal({ ...filled, dealType: "donation" as const });

    expect(deal).toStrictEqual({
      ...filled,
      dealType: "donation",
      doorPercent: null,
      costs: null,
      rent: null,
      deposit: null,
      ticketPresale: null,
      ticketDoor: null,
      expectedAttendance: null,
      presaleLinks: [],
    });
  });
});

describe("paymentStatus", () => {
  test.for([
    { from: "fixedFee", to: "versus", status: "paid", expected: "paid" },
    { from: "fixedFee", to: "venueRental", status: "paid", expected: "open" },
    { from: "venueRental", to: "fixedFee", status: "paid", expected: "open" },
    { from: "venueRental", to: "venueRental", status: "invoiced", expected: "open" },
    { from: "venueRental", to: "venueRental", status: "paid", expected: "paid" },
    { from: "doorDeal", to: "unpaid", status: "invoiced", expected: "open" },
  ] as const)(
    "turns $status into $expected when $from becomes $to",
    ({ from, to, status, expected }) => {
      const result = paymentStatus(from, to, status);

      expect(result).toBe(expected);
    },
  );
});

describe("dealSpecified", () => {
  test.for([
    { name: "a fixed fee without an amount", deal: { dealType: "fixedFee" }, expected: false },
    {
      name: "a fixed fee with an amount",
      deal: { dealType: "fixedFee", fee: 500 },
      expected: true,
    },
    {
      name: "a donation without an expected amount",
      deal: { dealType: "donation" },
      expected: true,
    },
    { name: "a door deal without a share", deal: { dealType: "doorDeal" }, expected: false },
    {
      name: "a door deal with a share",
      deal: { dealType: "doorDeal", doorPercent: 70 },
      expected: true,
    },
    {
      name: "a versus deal with only a fee",
      deal: { dealType: "versus", fee: 300 },
      expected: false,
    },
    {
      name: "a versus deal with fee and share",
      deal: { dealType: "versus", fee: 300, doorPercent: 80 },
      expected: true,
    },
    { name: "a venue rental without rent", deal: { dealType: "venueRental" }, expected: false },
    {
      name: "a venue rental with rent",
      deal: { dealType: "venueRental", rent: 400 },
      expected: true,
    },
    { name: "an unpaid gig", deal: { dealType: "unpaid" }, expected: true },
  ] as const)("is $expected for $name", ({ deal, expected }) => {
    expect(dealSpecified(terms(deal))).toBe(expected);
  });
});
