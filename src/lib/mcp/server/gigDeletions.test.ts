import { assert, describe, expect } from "vitest";

import { addEntry } from "#lib/finance/server/ledger.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { actor, buildExpenseInput, putOnTour } from "#lib/server/financeTesting.js";
import { callAs, idleRoutes, insertMember, toolContext } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";
import { getTour } from "#lib/tour/server/tour.service.js";

import { gigDeletions } from "./gigDeletions";

const deleteTourTool = gigDeletions.find((tool) => tool.name === "delete_tour");

describe("deleting gigs and tours", () => {
  test("deletes a gig", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    await callAs(db, ["booking"], "delete_gig", { id });

    expect(await getGig(db, id)).toBeUndefined();
  });

  test("refuses a gig with ledger entries", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed" });
    const finance = await insertMember(db, ["finance"]);
    await addEntry(db, "", { actor: actor(finance.id), gigId: id }, buildExpenseInput());

    const deleted = await callAs(db, ["booking"], "delete_gig", { id });

    assert(!deleted.ok);

    expect(deleted.error).toContain("delete_ledger_entry");
    expect(await getGig(db, id)).toBeDefined();
  });

  test("refuses a viewer deleting a gig", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const deleted = await callAs(db, [], "delete_gig", { id });

    expect(deleted.ok).toBe(false);
    expect(await getGig(db, id)).toBeDefined();
  });

  test("refuses a tour with ledger entries of its own", async ({ db, insertGig }) => {
    const id = await putOnTour(db, [await insertGig()]);
    const finance = await insertMember(db, ["finance"]);
    await addEntry(db, "", { actor: actor(finance.id), tourId: id }, buildExpenseInput());

    const deleted = await callAs(db, ["booking"], "delete_tour", { id });

    assert(!deleted.ok);

    expect(await getTour(db, id)).toBeDefined();
  });

  test("deletes a tour and keeps its gigs", async ({ db, insertGig }) => {
    const gig = await insertGig();
    const id = await putOnTour(db, [gig]);

    await callAs(db, ["booking"], "delete_tour", { id });

    expect(await getTour(db, id)).toBeUndefined();
    expect(await getGig(db, gig.id)).toBeDefined();
  });

  test("routes the gigs of a deleted tour again", async ({ db, insertGig }) => {
    assert(deleteTourTool);
    const gig = await insertGig();
    const id = await putOnTour(db, [gig]);
    const routes = idleRoutes();
    const user = await insertMember(db, ["booking"]);

    await deleteTourTool.call({ id }, toolContext(db, user, routes));

    expect(routes.updateRoutes).toHaveBeenCalledExactlyOnceWith([gig.id]);
  });

  test("routes nothing when the tour can't be deleted", async ({ db, insertGig }) => {
    assert(deleteTourTool);
    const id = await putOnTour(db, [await insertGig()]);
    const finance = await insertMember(db, ["finance"]);
    await addEntry(db, "", { actor: actor(finance.id), tourId: id }, buildExpenseInput());
    const routes = idleRoutes();
    const user = await insertMember(db, ["booking"]);

    await deleteTourTool.call({ id }, toolContext(db, user, routes));

    expect(routes.updateRoutes).not.toHaveBeenCalled();
  });
});
