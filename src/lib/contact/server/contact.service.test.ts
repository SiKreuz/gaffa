import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { transaction } from "#lib/server/db.js";
import { buildContactInput, test } from "#lib/server/testing.js";
import { deleteVenue } from "#lib/venue/server/venue.service.js";

import {
  createContact,
  deleteContact,
  getContact,
  listAllContacts,
  listContacts,
  updateContact,
} from "./contact.service";

describe("contacts", () => {
  test("returns a contact as a DTO", async ({ db, insertContact }) => {
    const { id, ...input } = await insertContact();

    const contact = await getContact(db, id);

    expect(contact).toStrictEqual({ id, ...input });
  });

  test("reads stored legacy roles as fixed roles and drops unknown ones", async ({
    db,
    insertContact,
  }) => {
    const { id } = await insertContact();
    await transaction(db, (tx) =>
      tx.orm.Contact.where({ id }).update({
        roles: JSON.stringify(["Technik", "promoter", "Merch", "Veranstalter"]),
      }),
    );

    const contact = await getContact(db, id);

    expect(contact?.roles).toStrictEqual(["tech", "booker"]);
  });

  test("updates a contact", async ({ db, insertContact }) => {
    const { id, venueId } = await insertContact();
    const input = buildContactInput();

    await updateContact(db, id, input);
    const contact = await getContact(db, id);

    expect(contact).toStrictEqual({ id, venueId, ...input });
  });

  test("deletes a contact", async ({ db, insertContact }) => {
    const { id } = await insertContact();

    await deleteContact(db, id);
    const contact = await getContact(db, id);

    expect(contact).toBeUndefined();
  });

  test("returns undefined for an unknown contact", async ({ db }) => {
    const contact = await getContact(db, faker.string.uuid());

    expect(contact).toBeUndefined();
  });

  test("lists the contacts of a venue by name as summaries", async ({
    db,
    insertVenue,
    insertContact,
  }) => {
    const venue = await insertVenue();
    const zoe = await insertContact({ name: "zoe", venueId: venue.id });
    const anna = await insertContact({ name: "Anna", venueId: venue.id });
    await insertContact();

    const contacts = await listContacts(db, venue.id);

    expect(contacts).toStrictEqual(
      [anna, zoe].map(({ id, venueId, name, phone, email, roles }) => ({
        id,
        venueId,
        name,
        phone,
        email,
        roles,
      })),
    );
  });

  test("lists the contacts of every venue by name", async ({ db, insertContact }) => {
    const zoe = await insertContact({ name: "zoe" });
    const anna = await insertContact({ name: "Anna" });

    const contacts = await listAllContacts(db);

    expect(contacts.map(({ id, venueId }) => ({ id, venueId }))).toStrictEqual(
      [anna, zoe].map(({ id, venueId }) => ({ id, venueId })),
    );
  });

  test("creates no contact for an unknown venue", async ({ db }) => {
    const id = await createContact(db, faker.string.uuid(), buildContactInput());

    expect(id).toBeUndefined();
  });

  test("deletes the contacts together with their venue", async ({ db, insertContact, root }) => {
    const { id, venueId } = await insertContact();

    await deleteVenue(db, root, venueId);
    const contact = await getContact(db, id);

    expect(contact).toBeUndefined();
  });
});

describe("contacts with unknown ids", () => {
  test("reports whether the contact exists", async ({ db, insertContact }) => {
    const { id, venueId: _venueId, ...input } = await insertContact();
    const unknown = faker.string.uuid();

    const found = [await updateContact(db, id, input), await updateContact(db, unknown, input)];

    expect(found).toStrictEqual([true, false]);
  });
});
