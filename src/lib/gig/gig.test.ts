import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import type { GigStatus } from "#lib/enums.js";
import {
  buildCar,
  buildGigDeal,
  buildGigTech,
  buildGigTravel,
  buildMember,
  buildSettings,
} from "#lib/testing/fixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { byStatus, defaultAnswerBy, gigFigures, gigOverview, monthGroups, yearGroups } from "./gig";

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
  const requested = { date: "2026-11-07", status: "requested" as const };

  test.for([
    {
      statuses: ["pending", "confirmed", "requested"] as const,
      expected: [pending, confirmed, requested],
    },
    { statuses: ["pending"] as const, expected: [pending] },
    { statuses: ["declined"] as const, expected: [declined] },
    { statuses: ["confirmed", "declined"] as const, expected: [confirmed, declined] },
  ])("keeps the gigs with the statuses $statuses", ({ statuses, expected }) => {
    const visible = byStatus([pending, confirmed, declined, requested], statuses);

    expect(visible).toStrictEqual(expected);
  });
});

describe("gigOverview", () => {
  const played = { id: fakeId("gig"), date: "2026-10-20", status: "confirmed" as const };
  const cancelled = { id: fakeId("gig"), date: "2026-10-27", status: "cancelled" as const };
  const declined = { id: fakeId("gig"), date: "2026-10-28", status: "declined" as const };
  const pending = { id: fakeId("gig"), date: "2026-11-02", status: "pending" as const };
  const confirmed = { id: fakeId("gig"), date: "2026-11-05", status: "confirmed" as const };
  const requested = { id: fakeId("gig"), date: "2026-11-07", status: "requested" as const };
  const gigs = [played, cancelled, declined, pending, confirmed, requested];

  test.for([
    {
      name: "splits at today and skips cancelled ones for the next one",
      statuses: ["requested", "pending", "confirmed", "cancelled"] as const,
      expected: {
        upcoming: [cancelled, pending, confirmed, requested],
        past: [played],
        next: pending,
      },
    },
    {
      name: "shows only gigs with the filtered status, played ones included",
      statuses: ["confirmed"] as const,
      expected: { upcoming: [confirmed], past: [played], next: pending },
    },
    {
      name: "picks the next gig whatever the chosen statuses",
      statuses: ["cancelled"] as const,
      expected: { upcoming: [cancelled], past: [], next: pending },
    },
  ])("$name", ({ statuses, expected }) => {
    const overview = gigOverview(gigs, statuses, today);

    expect(overview).toStrictEqual(expected);
  });

  test("lists past gigs newest first", () => {
    const older = { id: fakeId("gig"), date: "2026-09-01", status: "confirmed" as const };

    const overview = gigOverview([older, played], ["confirmed"], today);

    expect(overview.past).toStrictEqual([played, older]);
  });

  test.for([["confirmed", "requested"] as const, ["requested"] as const])(
    "skips a request for the next gig (filter %s)",
    (statuses) => {
      const request = { id: fakeId("gig"), date: "2026-10-30", status: "requested" as const };

      const overview = gigOverview([request], statuses, today);

      expect(overview.next).toBeUndefined();
    },
  );

  test.for([
    { statuses: ["pending", "confirmed"] as const, expected: [] },
    {
      statuses: ["confirmed", "requested"] as const,
      expected: [{ date: "2026-10-20", status: "requested" }],
    },
  ])(
    "lists a passed request among past gigs only when requests are shown ($statuses)",
    ({ statuses, expected }) => {
      const request = { id: fakeId("gig"), date: "2026-10-20", status: "requested" as const };

      const overview = gigOverview([request], statuses, today);

      expect(overview.past).toMatchObject(expected);
    },
  );
});

const answers = (...list: ("yes" | "no")[]) =>
  list.map((answer) => ({ userId: fakeId("user"), answer, answeredBy: null }));

describe("gigFigures", () => {
  const deal = buildGigDeal({ dealType: "fixedFee", fee: 500 });
  const settings = buildSettings({ dieselPrice: 2 });
  const travel = buildGigTravel({
    distanceKm: 100,
    returnKm: 90,
    tolls: 5,
    cars: [buildCar({ consumption: 10, fuel: "diesel", ratePerKm: null })],
  });
  const tech = buildGigTech({ soundEngineers: [buildMember()] });
  const rsvps = answers("yes", "yes", "yes", "no");
  const gig = { deal, travel, tech, rsvps, tourLeg: null, lineup: [] };

  test("counts a gig without a tour as a round trip from home, per Zusage and engineer", () => {
    const figures = gigFigures(gig, settings);

    expect(figures).toStrictEqual({
      people: 4,
      prices: { petrol: settings.petrolPrice, diesel: 2 },
      tripKm: 200,
      cost: 45,
      support: null,
      net: 455,
      perPerson: 113.75,
    });
  });

  test("pays the support fees out of the net", () => {
    const lineup = [{ fee: 100.1 }, { fee: null }, { fee: 49.9 }];

    const figures = gigFigures({ ...gig, lineup }, settings);

    expect(figures).toMatchObject({ support: 150, net: 305, perPerson: 76.25 });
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

describe("yearGroups", () => {
  const tour = { id: fakeId("tour"), name: faker.music.album() };
  const listed = (date: string, onTour: typeof tour | null = null) => ({
    id: fakeId("gig"),
    date,
    status: "confirmed" as const,
    tour: onTour,
    tripKm: null,
  });

  test("groups gigs newest first by year, then by month, keeping a tour together", () => {
    const december = listed("2026-12-05");
    const lastStop = listed("2026-09-13", tour);
    const firstStop = listed("2026-09-11", tour);
    const older = listed("2025-04-12");

    const groups = yearGroups([december, lastStop, firstStop, older]);

    expect(groups).toStrictEqual([
      {
        year: "2026",
        count: 3,
        months: [
          {
            month: "2026-12",
            runs: [{ key: december.id, tour: null, km: null, gigs: [december] }],
          },
          {
            month: "2026-09",
            runs: [{ key: lastStop.id, tour, km: null, gigs: [lastStop, firstStop] }],
          },
        ],
      },
      {
        year: "2025",
        count: 1,
        months: [
          { month: "2025-04", runs: [{ key: older.id, tour: null, km: null, gigs: [older] }] },
        ],
      },
    ]);
  });
});

describe("monthGroups", () => {
  const tour = { id: fakeId("tour"), name: faker.music.album() };
  const listed = (
    date: string,
    onTour: typeof tour | null,
    tripKm: number | null,
    status: GigStatus = "confirmed",
  ) => ({ id: fakeId("gig"), date, status, tour: onTour, tripKm });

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
