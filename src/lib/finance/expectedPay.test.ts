import { describe, expect, test } from "vitest";

import type { RsvpAnswer } from "#lib/enums.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import type { Settings } from "#lib/settings/settings.types.js";
import {
  buildCar,
  buildGigDeal,
  buildGigDetail,
  buildGigHospitality,
  buildGigTech,
  buildGigTravel,
  buildMember,
  buildSettings,
} from "#lib/testing/fixtures.js";
import { buildSupportAct } from "#lib/testing/gigFixtures.js";
import { fakeId } from "#lib/testing/ids.js";
import { buildTourLeg } from "#lib/testing/tourFixtures.js";

import { expectedPay } from "./expectedPay";

const engineerId = fakeId("user");
const [lena, jonas, tim] = [fakeId("user"), fakeId("user"), fakeId("user")];
const members = [{ id: lena }, { id: jonas }, { id: tim }];

const gigPaying = (fee: number, overrides: Partial<GigDetail> = {}) =>
  buildGigDetail({ deal: buildGigDeal({ dealType: "fixedFee", fee }), ...overrides });

const answer = (userId: typeof lena, given: RsvpAnswer) => ({
  userId,
  answer: given,
  answeredBy: null,
});

const payFor = (gig: GigDetail, rules: Partial<Settings> = {}) =>
  expectedPay(gig, { engineerId, members, settings: buildSettings({ petrolPrice: 2, ...rules }) });

describe("who the forecast counts as playing", () => {
  test("counts every member who hasn't said no, answered or not, plus the engineer", () => {
    const open = gigPaying(1200);
    const mixed = gigPaying(1200, { rsvps: [answer(lena, "yes"), answer(jonas, "no")] });

    expect([payFor(open), payFor(mixed)]).toStrictEqual([300, 400]);
  });

  test("leaves out answers of people who are no longer members", () => {
    const gig = gigPaying(1200, { rsvps: [answer(fakeId("user"), "yes")] });

    expect(payFor(gig)).toBe(300);
  });

  test("gives the engineer everything when every member said no", () => {
    const gig = gigPaying(1200, { rsvps: members.map(({ id }) => answer(id, "no")) });

    expect(payFor(gig)).toBe(1200);
  });
});

describe("the forecast of an engineer who is picked", () => {
  const [me, other] = [buildMember({ id: engineerId }), buildMember()];
  const pickedFor = (engineerShares: GigDetail["engineerShares"] = []) =>
    gigPaying(1200, { tech: buildGigTech({ soundEngineers: [me, other] }), engineerShares });

  test("shares with the other engineer of the gig", () => {
    expect(payFor(pickedFor())).toBe(240);
  });

  test("leaves out what the other engineer gets off the top", () => {
    const engineerShares = [{ userId: other.id, amount: 400 }];

    expect(payFor(pickedFor(engineerShares))).toBe(200);
  });

  test("keeps everyone's minimum", () => {
    expect(payFor(pickedFor(), { engineerMinimum: 300 })).toBe(300);
  });
});

describe("the rules of the forecast", () => {
  test.for<{ label: string; rules: Partial<Settings>; pay: number }>([
    { label: "the band cut", rules: { bandCutPercent: 20 }, pay: 240 },
    { label: "the minimum", rules: { bandCutPercent: 20, engineerMinimum: 350 }, pay: 350 },
    {
      label: "the engineer before the band cut",
      rules: { bandCutPercent: 20, engineerBeforeCut: true },
      pay: 300,
    },
  ])("apply $label", ({ rules, pay }) => {
    expect(payFor(gigPaying(1200), rules)).toBe(pay);
  });

  test("add the buyout and take off support fees", () => {
    const gig = gigPaying(1200, {
      hospitality: buildGigHospitality({ buyout: 100 }),
      lineup: [buildSupportAct({ fee: 500 })],
    });

    expect(payFor(gig)).toBe(200);
  });
});

describe("the travel cost in the forecast", () => {
  const travel = buildGigTravel({
    distanceKm: 100,
    returnKm: 300,
    cars: [buildCar({ fuel: "petrol", consumption: 10 })],
  });

  test.for([
    { label: "there and back without a tour", tourLeg: null, pay: 290 },
    {
      label: "only the own leg in the middle of a tour",
      tourLeg: buildTourLeg({ returnsHome: false }),
      pay: 295,
    },
    {
      label: "the leg and the drive home on a tour's last gig",
      tourLeg: buildTourLeg({ returnsHome: true }),
      pay: 280,
    },
  ])("is $label", ({ tourLeg, pay }) => {
    expect(payFor(gigPaying(1200, { travel, tourLeg }))).toBe(pay);
  });
});

describe("a travel cost nobody knows yet", () => {
  test("isn't deducted while the route is missing", () => {
    const travel = buildGigTravel({
      distanceKm: null,
      tolls: 40,
      cars: [buildCar({ fuel: "petrol", consumption: 10 })],
    });

    expect(payFor(gigPaying(1200, { travel }))).toBe(300);
  });
});

describe("a gig that makes a loss", () => {
  const loss = gigPaying(100, { lineup: [buildSupportAct({ fee: 400 })] });

  test("pays nothing without a minimum, never a negative amount", () => {
    expect(payFor(loss)).toBe(0);
  });

  test("still pays the minimum", () => {
    expect(payFor(loss, { engineerMinimum: 150 })).toBe(150);
  });
});

describe("an unfinished deal", () => {
  const soldTickets = { ticketPresale: 10, expectedAttendance: 100 };

  test.for<{ label: string; deal: Partial<GigDetail["deal"]> }>([
    { label: "a fixed fee without the fee", deal: { dealType: "fixedFee" } },
    { label: "a door deal without the percentage", deal: { dealType: "doorDeal", ...soldTickets } },
    { label: "a door deal without sales", deal: { dealType: "doorDeal", doorPercent: 70 } },
    { label: "a rented venue without the rent", deal: { dealType: "venueRental", ...soldTickets } },
    { label: "a donation without an estimate", deal: { dealType: "donation" } },
  ])("leaves the pay open for $label, even with a minimum", ({ deal }) => {
    const gig = buildGigDetail({ deal: buildGigDeal(deal) });

    expect(payFor(gig, { engineerMinimum: 150 })).toBeNull();
  });

  test("is not one that was agreed as unpaid", () => {
    const gig = buildGigDetail({ deal: buildGigDeal({ dealType: "unpaid" }) });

    expect(payFor(gig)).toBe(0);
  });
});
