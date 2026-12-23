import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";
import { z } from "zod";

import { updateTimetable } from "#lib/gig/server/gig.service.js";
import { updateAccommodation } from "#lib/hospitality/server/hospitality.service.js";
import { callAs } from "#lib/server/mcpTesting.js";
import {
  buildAccommodationInput,
  buildCarInput,
  buildTechInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { houseEngineer } from "#lib/tech/tech.schema.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

const checklistSchema = z.object({
  checklist: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        check: z.string().nullable(),
        kind: z.string(),
        done: z.boolean(),
      }),
    )
    .optional(),
});

describe("gig lookup tools", () => {
  test("shows a gig's timetable, tech, travel and accommodation", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const car = buildCarInput();
    const carId = await createCar(db, car);
    const show = { kind: "show" as const, start: "21:00", end: "22:30", label: "", fixed: false };
    await updateTimetable(db, id, [show]);
    const tech = buildTechInput({ soundEngineer: houseEngineer });
    await updateTech(db, id, tech);
    await updateTravel(db, id, buildTravelInput({ carIds: [carId] }));
    await updateAccommodation(db, id, buildAccommodationInput({ notNeeded: true, spots: [] }));

    const found = await callAs(db, [], "get_gig", { id });

    assert(found.ok);

    expect(found.data).toMatchObject({
      timetable: [{ kind: "show", start: "21:00", end: "22:30" }],
      tech: { soundEngineer: null, houseEngineer: true, techNotes: tech.techNotes },
      travel: { cars: [{ id: carId, name: car.name }] },
      accommodation: { notNeeded: true, spots: [] },
    });
  });

  test("shows booking the checklist with what is done", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateAccommodation(db, id, buildAccommodationInput({ notNeeded: true, spots: [] }));

    const found = await callAs(db, ["booking"], "get_gig", { id });

    assert(found.ok);
    const { checklist } = checklistSchema.parse(found.data);

    expect(checklist?.find((item) => item.check === "accommodation")).toMatchObject({
      kind: "derived",
      done: true,
    });
    expect(checklist?.find((item) => item.check === "gema")).toMatchObject({
      kind: "linked",
      done: false,
    });
  });

  test("leaves the checklist out for a viewer", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const found = await callAs(db, [], "get_gig", { id });

    assert(found.ok);

    expect(checklistSchema.parse(found.data).checklist).toBeUndefined();
  });

  test("lists the cars", async ({ db }) => {
    const name = faker.vehicle.model();
    const id = await createCar(db, buildCarInput({ name }));

    const listed = await callAs(db, [], "list_cars", {});

    assert(listed.ok);

    expect(listed.data).toContainEqual(expect.objectContaining({ id, name }));
  });
});
