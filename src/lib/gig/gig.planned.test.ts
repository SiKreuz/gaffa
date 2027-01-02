import { describe, expect, test } from "vitest";

import {
  buildCar,
  buildGigDeal,
  buildGigHospitality,
  buildGigTech,
  buildGigTravel,
  buildMember,
  buildSettings,
} from "#lib/testing/fixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { plannedFigures } from "./gig";

const answers = (...list: ("yes" | "no")[]) =>
  list.map((answer) => ({ userId: fakeId("user"), answer, answeredBy: null }));

describe("plannedFigures", () => {
  const settings = buildSettings({ dieselPrice: 2 });
  const gig = {
    deal: buildGigDeal({ dealType: "fixedFee", fee: 500 }),
    travel: buildGigTravel({
      distanceKm: 100,
      returnKm: 90,
      tolls: 5,
      cars: [buildCar({ consumption: 10, fuel: "diesel", ratePerKm: null })],
    }),
    tech: buildGigTech({ soundEngineers: [buildMember()] }),
    rsvps: answers("yes", "yes", "no"),
    hospitality: buildGigHospitality({ buyout: 30 }),
    tourLeg: null,
    lineup: [],
  };

  test("adds the buyout to the deal's income and counts a round trip from home", () => {
    const planned = plannedFigures(gig, settings);

    expect(planned).toStrictEqual({
      income: 530,
      travel: 45,
      support: null,
      rent: null,
      people: 3,
    });
  });

  test("plans the rent of a rented venue apart from the income it already took off", () => {
    const deal = buildGigDeal({
      dealType: "venueRental",
      rent: 300,
      costs: 50,
      ticketDoor: 10,
      expectedAttendance: 100,
    });

    const planned = plannedFigures({ ...gig, deal }, settings);

    expect(planned).toMatchObject({ income: 680, rent: 300 });
  });

  test("plans no rent for any other deal", () => {
    const deal = buildGigDeal({ dealType: "fixedFee", fee: 500, rent: 300 });

    const planned = plannedFigures({ ...gig, deal }, settings);

    expect(planned.rent).toBeNull();
  });

  test("plans the support fees as their sum in cents", () => {
    const lineup = [{ fee: 0.1 }, { fee: 0.2 }, { fee: null }];

    const planned = plannedFigures({ ...gig, lineup }, settings);

    expect(planned).toMatchObject({ income: 530, support: 0.3 });
  });

  test("plans no support fee when no act has one", () => {
    const planned = plannedFigures({ ...gig, lineup: [{ fee: null }] }, settings);

    expect(planned.support).toBeNull();
  });

  test("plans the support fees of a tour stop like any other gig", () => {
    const planned = plannedFigures(
      { ...gig, tourLeg: { returnsHome: false }, lineup: [{ fee: 120 }] },
      settings,
    );

    expect(planned).toMatchObject({ travel: 25, support: 120 });
  });

  test("sums income and buyout in cents", () => {
    const odd = {
      ...gig,
      deal: buildGigDeal({ dealType: "fixedFee", fee: 100.1 }),
      hospitality: buildGigHospitality({ buyout: 0.2 }),
    };

    const planned = plannedFigures(odd, settings);

    expect(planned.income).toBe(100.3);
  });

  test("counts the buyout of an unpaid gig as its income", () => {
    const unpaid = { ...gig, deal: buildGigDeal({ dealType: "unpaid" }) };

    const planned = plannedFigures(unpaid, settings);

    expect(planned.income).toBe(30);
  });

  test("keeps the deal's income without a buyout", () => {
    const planned = plannedFigures(
      { ...gig, hospitality: buildGigHospitality({ buyout: null }) },
      settings,
    );

    expect(planned.income).toBe(500);
  });

  test("leaves income and travel open for an empty deal without a route", () => {
    const empty = {
      ...gig,
      deal: buildGigDeal({ dealType: "fixedFee", fee: null }),
      travel: buildGigTravel({ distanceKm: null }),
    };

    const planned = plannedFigures(empty, settings);

    expect(planned).toStrictEqual({
      income: null,
      travel: null,
      support: null,
      rent: null,
      people: 3,
    });
  });

  test.for([
    { returnsHome: false, expected: 25 },
    { returnsHome: true, expected: 43 },
  ])("costs a tour stop with returnsHome $returnsHome as its leg", ({ returnsHome, expected }) => {
    const planned = plannedFigures({ ...gig, tourLeg: { returnsHome } }, settings);

    expect(planned.travel).toBe(expected);
  });
});
