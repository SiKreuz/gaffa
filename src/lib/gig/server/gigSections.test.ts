import { describe, expect } from "vitest";

import { archiveSoundEngineer, createSoundEngineer } from "#lib/server/services/soundEngineers.js";
import { test } from "#lib/server/testing.js";
import { createCar } from "#lib/travel/server/car.service.js";

import {
  getGig,
  updateAccommodation,
  updateDeal,
  updateHospitality,
  updateTech,
  updateTravel,
} from "./gig.service";

const techInput = {
  soundEngineerId: null,
  houseEngineer: 0,
  riderSent: 0,
  stagePlotSent: 0,
  inputListSent: 0,
  techNotes: "",
  backline: [],
} as const;

const anyId: unknown = expect.any(String);
const withId = <T extends object>(row: T) => ({ id: anyId, ...row });

describe("gig sections", () => {
  test("preselects the standard cars", async ({ db, insertGig }) => {
    await createCar(db, { name: "Bus", consumption: 10, fuel: "diesel", seats: 8, standard: true });
    await createCar(db, {
      name: "Kombi",
      consumption: 6,
      fuel: "benzin",
      seats: 5,
      standard: false,
    });
    const { id } = await insertGig();

    const gig = await getGig(db, id);

    expect(gig?.travel.cars.map((car) => car.name)).toStrictEqual(["Bus"]);
  });

  test("updates travel with people, fuel prices and cars", async ({ db, insertGig }) => {
    await createCar(db, { name: "Bus", consumption: 10, fuel: "diesel", seats: 8, standard: true });
    const kombi = {
      name: "Kombi",
      consumption: 6,
      fuel: "benzin",
      seats: 5,
      standard: false,
    } as const;
    const kombiId = await createCar(db, kombi);
    const { id } = await insertGig();
    const travel = {
      distanceKm: 120,
      durationMin: 90,
      returnKm: 110,
      returnMin: 80,
      people: 3,
      petrolPrice: 1.85,
      dieselPrice: 1.65,
      tolls: 5,
    };

    await updateTravel(db, id, { ...travel, carIds: [kombiId] });
    const gig = await getGig(db, id);

    expect(gig?.travel).toStrictEqual({ ...travel, cars: [{ id: kombiId, ...kombi }] });
  });

  test("updates the deal with presale links", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const fields = {
      dealType: "saalmiete",
      fee: null,
      doorPercent: null,
      costs: 50,
      rent: 400,
      deposit: null,
      ticketPresale: 15,
      ticketDoor: 18,
      expectedAttendance: 80,
      invoiceStatus: "offen",
      dealNotes: "",
    } as const;
    const presaleLinks = [{ label: "Eventim", url: "https://example.com" }];

    await updateDeal(db, id, { ...fields, gemaReported: 1, presaleLinks });
    const gig = await getGig(db, id);

    expect(gig?.deal).toStrictEqual({
      ...fields,
      gemaReported: true,
      presaleLinks: presaleLinks.map((row) => withId(row)),
    });
  });

  test("updates tech and backline", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const backline = [{ name: "Drumset", provider: "venue", note: "ohne Becken" }] as const;

    await updateTech(db, id, {
      ...techInput,
      houseEngineer: 1,
      riderSent: 1,
      techNotes: "IEM",
      backline: [...backline],
    });
    const gig = await getGig(db, id);

    expect(gig?.tech).toStrictEqual({
      soundEngineer: null,
      houseEngineer: true,
      riderSent: true,
      stagePlotSent: false,
      inputListSent: false,
      techNotes: "IEM",
      backline: backline.map((row) => withId(row)),
    });
  });

  test("keeps showing a sound engineer after they are archived", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const kim = { name: "Kim", phone: "0171 123456", email: "kim@example.com" };
    const engineerId = await createSoundEngineer(db, kim);
    const tech = { ...techInput, soundEngineerId: engineerId, backline: [] };
    await updateTech(db, id, tech);
    await archiveSoundEngineer(db, engineerId);

    expect((await getGig(db, id))?.tech.soundEngineer).toStrictEqual({ id: engineerId, ...kim });
    await updateTech(db, id, { ...tech, soundEngineerId: null });
    expect((await getGig(db, id))?.tech.soundEngineer).toBeNull();
  });

  test("updates hospitality with catering as a boolean", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const hospitality = { drinks: "5 Bons", buyout: 20, hospitalityNotes: "vegan" };

    await updateHospitality(db, id, { ...hospitality, catering: 1 });
    const gig = await getGig(db, id);

    expect(gig?.hospitality).toStrictEqual({ ...hospitality, catering: true });
  });

  test("updates the accommodation with its flags as booleans", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const accommodation = {
      accommodationType: "pension",
      accommodationName: "Lindenhof",
      accommodationAddress: "Lindenweg 3, Jena",
      accommodationLink: "",
      beds: 5,
      checkIn: "14:00",
      accommodationNotes: "",
    } as const;

    await updateAccommodation(db, id, { ...accommodation, breakfast: 1, accommodationPaid: 0 });
    const gig = await getGig(db, id);

    expect(gig?.accommodation).toStrictEqual({
      ...accommodation,
      breakfast: true,
      accommodationPaid: false,
    });
  });
});
