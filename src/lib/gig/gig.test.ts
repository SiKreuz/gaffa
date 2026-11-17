import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import type { GigStatus } from "#lib/enums.js";
import {
  buildCar,
  buildGigDeal,
  buildGigTech,
  buildGigTravel,
  buildSettings,
  buildSoundEngineer,
} from "#lib/testing/fixtures.js";

import {
  byStatus,
  defaultAnswerBy,
  gigFigures,
  gigOverview,
  headcount,
  monthGroups,
  listedCount,
  playedCount,
  statusCounts,
} from "./gig";

const today = "2026-10-27";

describe("defaultAnswerBy", () => {
  test.for([
    ["2026-12-31", 14, "2026-11-10"],
    ["2026-12-31", 5, "2026-11-01"],
    ["2026-11-05", 14, "2026-11-05"],
    ["2026-11-10", 14, "2026-11-10"],
    ["2026-12-31", null, null],
  ] as const)("for a gig on %s and %o days answers by %o", ([gigDate, answerDays, expected]) => {
    const answerBy = defaultAnswerBy(today, gigDate, answerDays);

    expect(answerBy).toBe(expected);
  });
});

describe("byStatus", () => {
  const pending = { date: "2026-11-02", status: "pending" as const };
  const confirmed = { date: "2026-11-05", status: "confirmed" as const };
  const declined = { date: "2026-11-06", status: "declined" as const };

  test.for([
    { status: null, expected: [pending, confirmed] },
    { status: "pending" as const, expected: [pending] },
    { status: "declined" as const, expected: [declined] },
  ])("keeps the gigs with status $status", ({ status, expected }) => {
    const visible = byStatus([pending, confirmed, declined], status);

    expect(visible).toStrictEqual(expected);
  });
});

describe("gigOverview", () => {
  const played = { id: faker.string.uuid(), date: "2026-10-20", status: "confirmed" as const };
  const cancelled = { id: faker.string.uuid(), date: "2026-10-27", status: "cancelled" as const };
  const declined = { id: faker.string.uuid(), date: "2026-10-28", status: "declined" as const };
  const pending = { id: faker.string.uuid(), date: "2026-11-02", status: "pending" as const };
  const confirmed = { id: faker.string.uuid(), date: "2026-11-05", status: "confirmed" as const };
  const gigs = [played, cancelled, declined, pending, confirmed];

  test.for([
    {
      name: "splits at today, hides declined gigs and skips cancelled ones for the next one",
      status: null,
      expected: {
        upcoming: [cancelled, pending, confirmed],
        past: [played],
        next: pending,
      },
    },
    {
      name: "shows only gigs with the filtered status, played ones included",
      status: "confirmed" as const,
      expected: { upcoming: [confirmed], past: [played], next: confirmed },
    },
    {
      name: "has no next gig when every upcoming one is cancelled",
      status: "cancelled" as const,
      expected: { upcoming: [cancelled], past: [], next: undefined },
    },
  ])("$name", ({ status, expected }) => {
    const overview = gigOverview(gigs, status, today);

    expect(overview).toStrictEqual(expected);
  });

  test("lists past gigs newest first", () => {
    const older = { id: faker.string.uuid(), date: "2026-09-01", status: "confirmed" as const };

    const overview = gigOverview([older, played], null, today);

    expect(overview.past).toStrictEqual([played, older]);
  });
});

const answers = (...list: ("yes" | "no")[]) =>
  list.map((answer) => ({ userId: faker.string.uuid(), answer, answeredBy: null }));

describe("headcount", () => {
  const engineer = buildSoundEngineer();

  test.for([
    {
      name: "counts the Zusagen",
      rsvps: answers("yes", "yes", "yes"),
      soundEngineer: null,
      expected: 3,
    },
    {
      name: "leaves out the Absagen",
      rsvps: answers("yes", "no"),
      soundEngineer: null,
      expected: 1,
    },
    {
      name: "adds a sound engineer person",
      rsvps: answers("yes", "yes"),
      soundEngineer: engineer,
      expected: 3,
    },
    { name: "is zero without Zusagen", rsvps: [], soundEngineer: null, expected: 0 },
  ])("$name", ({ rsvps, soundEngineer, expected }) => {
    const tech = buildGigTech({ soundEngineer });

    expect(headcount({ rsvps, tech })).toBe(expected);
  });

  test("leaves out the house engineer", () => {
    const tech = buildGigTech({ soundEngineer: null, houseEngineer: true });

    expect(headcount({ rsvps: answers("yes"), tech })).toBe(1);
  });
});

describe("gigFigures", () => {
  const deal = buildGigDeal({ dealType: "fixedFee", fee: 500 });
  const settings = buildSettings({ dieselPrice: 2 });
  const travel = buildGigTravel({
    distanceKm: 100,
    returnKm: 90,
    tolls: 5,
    cars: [buildCar({ consumption: 10, fuel: "diesel" })],
  });
  const tech = buildGigTech({ soundEngineer: buildSoundEngineer() });
  const rsvps = answers("yes", "yes", "yes", "no");
  const gig = { deal, travel, tech, rsvps, tourLeg: null };

  test("counts a gig without a tour as a round trip from home, per Zusage and engineer", () => {
    const figures = gigFigures(gig, settings);

    expect(figures).toStrictEqual({
      people: 4,
      prices: { petrol: settings.petrolPrice, diesel: 2 },
      tripKm: 200,
      cost: 45,
      net: 455,
      perPerson: 113.75,
    });
  });

  test("leaves the share per person open without Zusagen", () => {
    const figures = gigFigures({ ...gig, rsvps: [], tech: buildGigTech() }, settings);

    expect(figures).toMatchObject({ people: 0, net: 455, perPerson: null });
  });

  test("counts a tour stop that drives on only one way", () => {
    const figures = gigFigures({ ...gig, tourLeg: { returnsHome: false } }, settings);

    expect(figures).toMatchObject({ tripKm: 100, cost: 25, net: 475 });
  });

  test("counts the last tour stop with the drive home", () => {
    const figures = gigFigures({ ...gig, tourLeg: { returnsHome: true } }, settings);

    expect(figures).toMatchObject({ tripKm: 190, net: 457 });
  });

  test("leaves distance and cost open without a route", () => {
    const figures = gigFigures({ ...gig, travel: buildGigTravel({ distanceKm: null }) }, settings);

    expect(figures).toMatchObject({ tripKm: null, cost: null, net: 500 });
  });
});

describe("monthGroups", () => {
  const tour = { id: faker.string.uuid(), name: faker.music.album() };
  const listed = (
    date: string,
    onTour: typeof tour | null,
    tripKm: number | null,
    status: GigStatus = "confirmed",
  ) => ({ id: faker.string.uuid(), date, status, tour: onTour, tripKm });

  test("groups gigs by month and runs of the same tour", () => {
    const solo = listed("2026-12-05", null, 212);
    const first = listed("2027-01-15", tour, 398);
    const second = listed("2027-01-16", tour, null);
    const after = listed("2027-01-30", null, 40);

    const groups = monthGroups([solo, first, second, after]);

    expect(groups).toStrictEqual([
      { month: "2026-12", runs: [{ key: solo.id, tour: null, km: 212, gigs: [solo] }] },
      {
        month: "2027-01",
        runs: [
          { key: first.id, tour, km: 398, gigs: [first, second] },
          { key: after.id, tour: null, km: 40, gigs: [after] },
        ],
      },
    ]);
  });

  test("gives each run a unique key when another gig sits between two stops of a tour", () => {
    const first = listed("2026-12-05", tour, null);
    const between = listed("2026-12-06", null, null);
    const last = listed("2026-12-07", tour, null);

    const [december] = monthGroups([first, between, last]);

    const keys = december?.runs.map((run) => run.key);
    expect(keys).toStrictEqual([first.id, between.id, last.id]);
  });

  test.for(["declined", "cancelled"] as const)(
    "leaves a %s gig out of the tour run's km",
    (status) => {
      const first = listed("2027-02-01", tour, 120);
      const offRoute = listed("2027-02-02", tour, 80, status);
      const last = listed("2027-02-03", tour, 150);

      const [group] = monthGroups([first, offRoute, last]);

      expect(group?.runs).toStrictEqual([
        { key: first.id, tour, km: 270, gigs: [first, offRoute, last] },
      ]);
    },
  );
});

describe("statusCounts", () => {
  test("counts gigs per status", () => {
    const gigs = [
      { status: "pending" as const },
      { status: "pending" as const },
      { status: "declined" as const },
    ];

    const counts = statusCounts(gigs);

    expect(counts).toStrictEqual({
      pending: 2,
      confirmed: 0,
      declined: 1,
      cancelled: 0,
    });
  });
});

describe("playedCount", () => {
  test("counts confirmed gigs before today", () => {
    const gigs = [
      { date: "2026-10-31", status: "confirmed" as const },
      { date: "2026-10-30", status: "confirmed" as const },
      { date: "2026-11-01", status: "confirmed" as const },
      { date: "2026-10-30", status: "cancelled" as const },
      { date: "2026-10-30", status: "pending" as const },
    ];

    const count = playedCount(gigs, "2026-11-01");

    expect(count).toBe(2);
  });
});

describe("listedCount", () => {
  test("counts every gig but the declined ones", () => {
    const count = listedCount({ pending: 2, confirmed: 3, declined: 4, cancelled: 1 });

    expect(count).toBe(6);
  });
});
