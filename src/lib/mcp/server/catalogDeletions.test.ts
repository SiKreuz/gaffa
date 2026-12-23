import { assert, describe, expect } from "vitest";

import { getAct } from "#lib/act/server/act.service.js";
import { getContact } from "#lib/contact/server/contact.service.js";
import { getFestival } from "#lib/festival/server/festival.service.js";
import { insertAct } from "#lib/server/actTesting.js";
import { insertFestival } from "#lib/server/festivalTesting.js";
import { callAs } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { getVenue } from "#lib/venue/server/venue.service.js";

describe("deleting catalog entries", () => {
  test("deletes a venue and names what it deleted", async ({ db, insertVenue }) => {
    const { id, name } = await insertVenue();

    const deleted = await callAs(db, ["booking"], "delete_venue", { id });

    assert(deleted.ok);

    expect(deleted.data).toStrictEqual({ deleted: { id, name } });
    expect(await getVenue(db, id)).toBeUndefined();
  });

  test("deletes a band", async ({ db }) => {
    const { id } = await insertAct(db);

    await callAs(db, ["booking"], "delete_act", { id });

    expect(await getAct(db, id)).toBeUndefined();
  });

  test("deletes a contact", async ({ db, insertContact }) => {
    const { id } = await insertContact();

    await callAs(db, ["booking"], "delete_contact", { id });

    expect(await getContact(db, id)).toBeUndefined();
  });

  test("deletes a festival", async ({ db }) => {
    const { id } = await insertFestival(db);

    await callAs(db, ["booking"], "delete_festival", { id });

    expect(await getFestival(db, id)).toBeUndefined();
  });

  test("refuses a viewer", async ({ db, insertVenue }) => {
    const { id } = await insertVenue();

    const deleted = await callAs(db, [], "delete_venue", { id });

    expect(deleted.ok).toBe(false);
    expect(await getVenue(db, id)).toBeDefined();
  });

  test("answers an id that is already gone as done", async ({ db }) => {
    const id = fakeId("venue");

    const deleted = await callAs(db, ["booking"], "delete_venue", { id });

    assert(deleted.ok);

    expect(deleted.data).toStrictEqual({ alreadyGone: id });
  });
});
