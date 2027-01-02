import { assert, describe, expect, vi } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { freezeEstimates } from "#lib/gig/server/frozenEstimate.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { updateHospitality } from "#lib/hospitality/server/hospitality.service.js";
import type { ActId, CarId, GigId, UserId, VenueId } from "#lib/ids.js";
import { insertAct } from "#lib/server/actTesting.js";
import { currentDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { test } from "#lib/server/routeTesting.js";
import { fakeServices } from "#lib/server/routingTesting.js";
import {
  buildCarInput,
  buildDealInput,
  buildHomeInput,
  buildHospitalityInput,
  buildTravelInput,
} from "#lib/server/testing.js";
import { createCrewWithoutAccount } from "#lib/server/userTesting.js";
import { updateHome } from "#lib/settings/server/settings.service.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { takeSeat } from "#lib/travel/server/seat.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { gigActions } from "./actions.server";
import { sectionActions } from "./sections.server";

const actions = { ...gigActions, ...sectionActions };
const played = "2018-05-12";
const route = "/gigs/[id]";

type Scene = {
  title: string;
  member: UserId;
  engineer: UserId;
  act: ActId;
  venue: VenueId;
  car: CarId;
};

type Case = {
  action: keyof typeof actions;
  fields: (scene: Scene) => Record<string, string>;
  moved: Record<string, number>;
};

const cases: Case[] = [
  { action: "rsvp", fields: () => ({ answer: "yes" }), moved: { people: 1 } },
  {
    action: "memberRsvp",
    fields: ({ member }) => ({ userId: member, answer: "yes" }),
    moved: { people: 1 },
  },
  {
    action: "basics",
    fields: ({ title, venue }) => ({ title, date: played, type: "club", venueId: venue }),
    moved: { travel: 49.4 },
  },
  {
    action: "lineup",
    fields: ({ act }) => ({
      acts: JSON.stringify([{ actId: act, stageTime: "", sharesBackline: false, fee: "75" }]),
    }),
    moved: { support: 75 },
  },
  {
    action: "tech",
    fields: ({ engineer }) => ({ soundEngineers: JSON.stringify([engineer]) }),
    moved: { people: 1 },
  },
  {
    action: "deal",
    fields: () => ({ dealType: "venueRental", rent: "310" }),
    moved: { rent: 310 },
  },
  {
    action: "travel",
    fields: () => ({ distanceKm: "100", returnKm: "100", carIds: "[]", tolls: "35" }),
    moved: { travel: 35 },
  },
  { action: "hospitality", fields: () => ({ buyout: "60" }), moved: { income: 460 } },
  { action: "takeSeat", fields: ({ car }) => ({ carId: car }), moved: { people: 1 } },
  {
    action: "placePassenger",
    fields: ({ car, member }) => ({ carId: car, userId: member, seated: "on" }),
    moved: { people: 1 },
  },
];

async function insertPlan(db: Db, id: GigId): Promise<CarId> {
  const car = await createCar(db, buildCarInput({ fuel: "electric", ratePerKm: 0.2 }));
  await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: 400 }));
  await updateHospitality(db, id, buildHospitalityInput({ buyout: null }));
  await updateTravel(
    db,
    id,
    buildTravelInput({ carIds: [car], distanceKm: null, returnKm: null, tolls: null }),
  );
  return car;
}

async function answerRoutes(db: Db) {
  vi.spyOn(globalThis, "fetch").mockImplementation(
    fakeServices({}).fetch as unknown as typeof fetch,
  );
  await updateHome(db, buildHomeInput({ homeLat: 51.05, homeLon: 13.74 }));
}

async function plannedOf(db: Db, id: GigId) {
  const gig = await getGig(db, id);
  assert(gig?.planned);
  return gig.planned;
}

describe("the estimate of a played gig", () => {
  test.for(cases)(
    "follows a change posted to $action",
    async ({ action, fields, moved }, { db, visit, insertGig, insertMember, insertVenue }) => {
      await answerRoutes(db);
      const { id, title } = await insertGig({ status: "confirmed", date: played });
      const member = await insertMember("booking");
      const car = await insertPlan(db, id);
      const posted = fields({
        title,
        member: member.id,
        engineer: await createCrewWithoutAccount(db),
        act: (await insertAct(db)).id,
        venue: (await insertVenue({ lat: 51.34, lon: 12.37 })).id,
        car,
      });
      await freezeEstimates(db, currentDay());
      const before = await plannedOf(db, id);

      const { status } = await visit(
        { route, params: { id }, as: member.id, search: `?/${action}`, form: posted },
        (event): Promise<unknown> => actions[action](event),
      );
      const after = await plannedOf(db, id);

      expect(status).toBe(200);
      expect(before).not.toMatchObject(moved);
      expect(after).toMatchObject(moved);
    },
  );

  test("includes the route calculated after a travel save", async ({
    db,
    visit,
    insertGig,
    insertMember,
    insertVenue,
  }) => {
    await answerRoutes(db);
    const venue = await insertVenue({ lat: 51.34, lon: 12.37 });
    const { id } = await insertGig({ status: "confirmed", date: played, venueId: venue.id });
    const member = await insertMember("booking");
    const car = await insertPlan(db, id);
    await freezeEstimates(db, currentDay());
    const before = await plannedOf(db, id);

    const form = { carIds: JSON.stringify([car]) };
    await visit({ route, params: { id }, as: member.id, search: "?/travel", form }, actions.travel);
    const after = await plannedOf(db, id);

    expect([before.travel, after.travel]).toStrictEqual([null, 49.4]);
  });

  test("follows a member leaving their car seat", async ({
    db,
    visit,
    insertGig,
    insertMember,
  }) => {
    const { id } = await insertGig({ status: "confirmed", date: played });
    const member = await insertMember("booking");
    const car = await insertPlan(db, id);
    await takeSeat(db, { gigId: id, carId: car, userId: member.id });
    await freezeEstimates(db, currentDay());
    const before = await plannedOf(db, id);

    await visit(
      { route, params: { id }, as: member.id, search: "?/leaveCar", form: {} },
      actions.leaveCar,
    );
    const after = await plannedOf(db, id);

    expect([before.people, after.people]).toStrictEqual([1, 0]);
  });
});
