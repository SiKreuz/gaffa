import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { gigOverview, openItems } from "./gig";

const today = "2026-10-27";

const settled = {
  basics: { date: "2026-11-01" },
  venue: { name: faker.company.name() },
  tech: { riderSent: true, backline: [{ provider: "wir" as const }] },
  deal: { invoiceStatus: "offen" as const, dealType: "festgage" as const },
};

describe("openItems", () => {
  test.for([
    { name: "lists nothing for a settled upcoming gig", gig: settled, expected: [] },
    {
      name: "asks to clear up backline with an unclear provider",
      gig: {
        ...settled,
        tech: {
          riderSent: true,
          backline: [{ provider: "wir" as const }, { provider: "unklar" as const }],
        },
      },
      expected: ["Backline klären"],
    },
    {
      name: "asks to send the tech rider",
      gig: { ...settled, tech: { riderSent: false, backline: [] } },
      expected: ["Tech Rider schicken"],
    },
    {
      name: "reports a missing venue",
      gig: { ...settled, venue: null },
      expected: ["Venue fehlt"],
    },
    {
      name: "asks for an invoice after a paid gig",
      gig: { ...settled, basics: { date: "2026-10-26" } },
      expected: ["Rechnung stellen"],
    },
    {
      name: "asks for no invoice on the day of the gig",
      gig: { ...settled, basics: { date: today } },
      expected: [],
    },
    {
      name: "asks for no invoice after an unpaid gig",
      gig: {
        ...settled,
        basics: { date: "2026-10-26" },
        deal: { invoiceStatus: "offen" as const, dealType: "unbezahlt" as const },
      },
      expected: [],
    },
    {
      name: "asks for no invoice once it is sent",
      gig: {
        ...settled,
        basics: { date: "2026-10-26" },
        deal: { invoiceStatus: "gestellt" as const, dealType: "festgage" as const },
      },
      expected: [],
    },
    {
      name: "lists every open item in order",
      gig: {
        basics: { date: "2026-10-26" },
        venue: null,
        tech: { riderSent: false, backline: [{ provider: "unklar" as const }] },
        deal: { invoiceStatus: "offen" as const, dealType: "tuerdeal" as const },
      },
      expected: ["Backline klären", "Tech Rider schicken", "Venue fehlt", "Rechnung stellen"],
    },
  ])("$name", ({ gig, expected }) => {
    const items = openItems(gig, today);

    expect(items).toStrictEqual(expected);
  });
});

describe("gigOverview", () => {
  const played = { id: faker.string.uuid(), date: "2026-10-20", status: "gespielt" as const };
  const cancelled = { id: faker.string.uuid(), date: "2026-10-27", status: "abgesagt" as const };
  const option = { id: faker.string.uuid(), date: "2026-11-02", status: "option" as const };
  const confirmed = { id: faker.string.uuid(), date: "2026-11-05", status: "bestaetigt" as const };
  const gigs = [played, cancelled, option, confirmed];

  test.for([
    {
      name: "splits at today and skips cancelled gigs for the next one",
      status: null,
      expected: { upcoming: [cancelled, option, confirmed], past: [played], next: option },
    },
    {
      name: "shows only gigs with the filtered status",
      status: "bestaetigt" as const,
      expected: { upcoming: [confirmed], past: [], next: confirmed },
    },
    {
      name: "has no next gig when every upcoming one is cancelled",
      status: "abgesagt" as const,
      expected: { upcoming: [cancelled], past: [], next: undefined },
    },
  ])("$name", ({ status, expected }) => {
    const overview = gigOverview(gigs, status, today);

    expect(overview).toStrictEqual(expected);
  });

  test("lists past gigs newest first", () => {
    const older = { id: faker.string.uuid(), date: "2026-09-01", status: "gespielt" as const };

    const overview = gigOverview([older, played], null, today);

    expect(overview.past).toStrictEqual([played, older]);
  });
});
