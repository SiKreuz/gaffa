import { assert, describe, expect } from "vitest";

import { setEngineerShare } from "#lib/finance/server/engineerShare.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { answerGig } from "#lib/gig/server/rsvp.service.js";
import { placeGuest, updateAccommodation } from "#lib/hospitality/server/hospitality.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import { toDay } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import {
  buildAccommodationInput,
  buildCarInput,
  buildLodgingInput,
  buildTechInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { createCrewWithoutAccount } from "#lib/server/userTesting.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { takeSeat } from "#lib/travel/server/seat.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { changeUser, deleteUser, removeCrewWithoutAccount } from "./leaving.service";
import { mergeIntoAccount } from "./merge.service";

const today = "2026-11-30";
const day = toDay(today);
const yesterday = "2026-11-29";
const tomorrow = "2026-12-01";

async function offerPlaces(db: Db, gigId: GigId) {
  const carId = await createCar(db, buildCarInput({ seats: 1 }));
  await updateTravel(db, gigId, buildTravelInput({ carIds: [carId] }));
  await updateAccommodation(
    db,
    gigId,
    buildAccommodationInput({ spots: [buildLodgingInput({ beds: 1 })] }),
  );
  const gig = await getGig(db, gigId);
  const spot = gig?.accommodation.spots[0];
  assert(spot);
  return { carId, lodgingId: spot.id };
}

async function fillPlaces(db: Db, gigId: GigId, userId: UserId) {
  const places = await offerPlaces(db, gigId);
  await takeSeat(db, { gigId, carId: places.carId, userId });
  await placeGuest(db, { gigId, lodgingId: places.lodgingId, userId });
  return places;
}

async function mix(db: Db, gigId: GigId, engineerId: UserId) {
  await updateTech(db, gigId, buildTechInput({ soundEngineers: [engineerId] }));
  await setEngineerShare(db, { gigId, userId: engineerId, amount: 150 });
}

async function traces(db: Db, gigId: GigId) {
  const gig = await getGig(db, gigId);
  assert(gig);
  const answers = await db.orm.GigRsvp.where({ gigId }).select("userId").all();
  return {
    answered: answers.map((answer) => answer.userId),
    seated: gig.travel.passengers.map((seat) => seat.userId),
    sleeping: gig.accommodation.spots.flatMap((spot) => spot.guestIds),
    engineers: gig.tech.soundEngineers.map((engineer) => engineer.id),
    shares: gig.engineerShares.map((share) => share.amount),
  };
}

const none = { answered: [], seated: [], sleeping: [], engineers: [], shares: [] };

describe("leaving the band", () => {
  test.for([
    {
      how: "being removed",
      leave: (db: Db, adminId: UserId, id: UserId) => deleteUser(db, adminId, id, day),
    },
    {
      how: "becoming crew",
      leave: (db: Db, adminId: UserId, id: UserId) =>
        changeUser(db, adminId, { id, crew: true, roles: [] }, day),
    },
  ])(
    "by $how frees answers, seats and beds from today on and keeps played gigs",
    async ({ leave }, { db, insertGig, insertUser }) => {
      const gigs = [
        await insertGig({ date: yesterday }),
        await insertGig({ date: today }),
        await insertGig({ date: tomorrow }),
      ];
      const [admin, member] = [await insertUser(), await insertUser()];
      for (const gig of gigs) {
        await answerGig(db, { gigId: gig.id, userId: member.id, answer: "yes" });
        await fillPlaces(db, gig.id, member.id);
      }

      await leave(db, admin.id, member.id);
      const left = await Promise.all(gigs.map((gig) => traces(db, gig.id)));

      const kept = { ...none, answered: [member.id], seated: [member.id], sleeping: [member.id] };

      expect(left).toStrictEqual([kept, none, none]);
    },
  );

  test("frees a festival gig whose open day may still come", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig({ date: yesterday, status: "requested" });
    await transaction(db, (tx) =>
      tx.orm.Gig.where({ id: gig.id }).updateFirst({ openUntil: toDay(tomorrow) }),
    );
    const [admin, member] = [await insertUser(), await insertUser()];
    await answerGig(db, { gigId: gig.id, userId: member.id, answer: "yes" });

    await deleteUser(db, admin.id, member.id, day);

    expect(await traces(db, gig.id)).toStrictEqual(none);
  });

  test("lets someone else take the full car and bed", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig({ date: tomorrow });
    const [admin, member] = [await insertUser(), await insertUser()];
    const { carId, lodgingId } = await fillPlaces(db, gig.id, member.id);
    const place = { gigId: gig.id, userId: admin.id };

    await deleteUser(db, admin.id, member.id, day);
    const seat = await takeSeat(db, { ...place, carId }, { respectSeats: true });
    const bed = await placeGuest(db, { ...place, lodgingId }, { respectBeds: true });

    expect([seat, bed]).toStrictEqual(["seated", "placed"]);
  });

  test("leaves the other members' answers and places alone", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig({ date: tomorrow });
    const [admin, member] = [await insertUser(), await insertUser()];
    await answerGig(db, { gigId: gig.id, userId: admin.id, answer: "yes" });
    await fillPlaces(db, gig.id, admin.id);

    await deleteUser(db, admin.id, member.id, day);

    expect(await traces(db, gig.id)).toStrictEqual({
      ...none,
      answered: [admin.id],
      seated: [admin.id],
      sleeping: [admin.id],
    });
  });

  test("keeps everything when only the band roles change", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig({ date: tomorrow });
    const [admin, member] = [await insertUser(), await insertUser()];
    await answerGig(db, { gigId: gig.id, userId: member.id, answer: "yes" });
    await fillPlaces(db, gig.id, member.id);

    await changeUser(db, admin.id, { id: member.id, crew: false, roles: ["booking"] }, day);

    expect(await traces(db, gig.id)).toStrictEqual({
      ...none,
      answered: [member.id],
      seated: [member.id],
      sleeping: [member.id],
    });
  });
});

describe("a sound engineer leaving", () => {
  test("is cleared from gigs from today on and kept on played ones", async ({
    db,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const gigs = [await insertGig({ date: yesterday }), await insertGig({ date: today })];
    const [admin, engineer] = [await insertUser(), await insertCrew()];
    for (const gig of gigs) {
      await mix(db, gig.id, engineer.id);
      await fillPlaces(db, gig.id, engineer.id);
    }

    await deleteUser(db, admin.id, engineer.id, day);
    const left = await Promise.all(gigs.map((gig) => traces(db, gig.id)));

    expect(left).toStrictEqual([
      {
        answered: [],
        seated: [engineer.id],
        sleeping: [engineer.id],
        engineers: [engineer.id],
        shares: [150],
      },
      none,
    ]);
  });

  test("is treated the same without an account", async ({ db, insertGig }) => {
    const gigs = [await insertGig({ date: yesterday }), await insertGig({ date: tomorrow })];
    const engineerId = await createCrewWithoutAccount(db);
    for (const gig of gigs) {
      await mix(db, gig.id, engineerId);
      await fillPlaces(db, gig.id, engineerId);
    }

    await removeCrewWithoutAccount(db, engineerId, day);
    const left = await Promise.all(gigs.map((gig) => traces(db, gig.id)));

    expect(left).toMatchObject([
      { engineers: [engineerId], shares: [150], seated: [engineerId] },
      none,
    ]);
  });

  test("leaves another engineer's gig alone", async ({ db, insertGig, insertUser, insertCrew }) => {
    const gig = await insertGig({ date: tomorrow });
    const [admin, leaving, staying] = [await insertUser(), await insertCrew(), await insertCrew()];
    await mix(db, gig.id, staying.id);

    await deleteUser(db, admin.id, leaving.id, day);

    expect(await traces(db, gig.id)).toMatchObject({ engineers: [staying.id], shares: [150] });
  });
});

describe("a member becoming crew", () => {
  test("keeps the bed and seat on a gig they mix, but not the answer", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig({ date: tomorrow });
    const [admin, member] = [await insertUser(), await insertUser()];
    await answerGig(db, { gigId: gig.id, userId: member.id, answer: "yes" });
    await addGigEngineer(db, gig.id, member.id);
    await fillPlaces(db, gig.id, member.id);

    await changeUser(db, admin.id, { id: member.id, crew: true, roles: [] }, day);

    expect(await traces(db, gig.id)).toStrictEqual({
      answered: [],
      seated: [member.id],
      sleeping: [member.id],
      engineers: [member.id],
      shares: [],
    });
  });

  test("frees the gigs they don't mix when merged into crew", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const [mixed, other] = [await insertGig({ date: tomorrow }), await insertGig({ date: today })];
    const engineerId = await createCrewWithoutAccount(db);
    await mix(db, mixed.id, engineerId);
    await fillPlaces(db, mixed.id, engineerId);
    const account = await insertUser();
    await answerGig(db, { gigId: other.id, userId: account.id, answer: "yes" });
    await fillPlaces(db, other.id, account.id);

    await mergeIntoAccount(db, { engineerId, accountId: account.id }, day);

    expect(await traces(db, mixed.id)).toMatchObject({
      engineers: [account.id],
      seated: [account.id],
      sleeping: [account.id],
    });
    expect(await traces(db, other.id)).toStrictEqual(none);
  });
});
