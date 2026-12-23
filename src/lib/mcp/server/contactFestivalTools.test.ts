import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { getContact } from "#lib/contact/server/contact.service.js";
import { getFestival } from "#lib/festival/server/festival.service.js";
import { contactIdSchema, festivalIdSchema } from "#lib/ids.js";
import { insertAct } from "#lib/server/actTesting.js";
import type { Db } from "#lib/server/db.js";
import { callAs, createdId } from "#lib/server/mcpTesting.js";
import { buildVenueInput, test } from "#lib/server/testing.js";
import { createVenue } from "#lib/venue/server/venue.service.js";

const call = (db: Db, name: string, args: object) => callAs(db, ["booking"], name, args);

describe("contact tools", () => {
  test("creates a contact for a venue with roles", async ({ db }) => {
    const venueId = await createVenue(db, buildVenueInput());

    const created = await call(db, "create_contact", {
      name: faker.person.fullName(),
      roles: ["booker"],
      owner: { kind: "venue", id: venueId },
    });

    assert(created.ok);
    const contact = await getContact(db, createdId(contactIdSchema, created.data));

    expect(contact).toMatchObject({ roles: ["booker"], owners: [{ kind: "venue", id: venueId }] });
  });

  test("assigns a contact to a band", async ({ db }) => {
    const act = await insertAct(db);
    const created = await call(db, "create_contact", { name: faker.person.fullName() });
    assert(created.ok);
    const contactId = createdId(contactIdSchema, created.data);

    await call(db, "assign_contact", { contactId, owner: { kind: "act", id: act.id } });

    expect(await getContact(db, contactId)).toMatchObject({
      owners: [{ kind: "act", id: act.id }],
    });
  });
});

describe("festival tools", () => {
  test("creates a festival and refuses the same name in the same year", async ({ db }) => {
    const festival = { name: faker.company.name(), startDate: "2019-07-12", endDate: "2019-07-14" };
    const created = await call(db, "create_festival", festival);
    assert(created.ok);

    const again = await call(db, "create_festival", {
      ...festival,
      startDate: "2019-08-01",
      endDate: "2019-08-02",
    });

    expect(await getFestival(db, createdId(festivalIdSchema, created.data))).toMatchObject(
      festival,
    );
    expect(again.ok).toBe(false);
  });

  test("refuses a last day before the first", async ({ db }) => {
    const created = await call(db, "create_festival", {
      name: faker.company.name(),
      startDate: "2019-07-12",
      endDate: "2019-07-10",
    });

    assert(!created.ok);

    expect(created.error).toContain("endDate");
  });
});
