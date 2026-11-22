import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { deleteAct } from "#lib/act/server/act.service.js";
import { insertAct, insertActContact } from "#lib/server/actTesting.js";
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

    await updateContact(db, { owner: { kind: "venue", id: venueId }, id }, input);
    const contact = await getContact(db, id);

    expect(contact).toStrictEqual({ id, venueId, actId: null, ...input });
  });

  test("deletes a contact", async ({ db, insertContact }) => {
    const { id, venueId } = await insertContact();

    await deleteContact(db, { owner: { kind: "venue", id: venueId }, id });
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

    const contacts = await listContacts(db, { kind: "venue", id: venue.id });

    expect(contacts).toStrictEqual(
      [anna, zoe].map(({ id, venueId, actId, name, phone, email, roles }) => ({
        id,
        venueId,
        actId,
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

  test("creates a contact that belongs to an act", async ({ db }) => {
    const { id, actId, ...input } = await insertActContact(db);

    const contact = await getContact(db, id);

    expect(contact).toStrictEqual({ id, actId, ...input });
  });

  test("lists the contacts of an act by name", async ({ db }) => {
    const act = await insertAct(db);
    const zoe = await insertActContact(db, { name: "zoe", actId: act.id });
    const anna = await insertActContact(db, { name: "Anna", actId: act.id });
    await insertActContact(db);

    const contacts = await listContacts(db, { kind: "act", id: act.id });

    expect(contacts.map((contact) => contact.id)).toStrictEqual([anna.id, zoe.id]);
  });

  test("creates no contact for an unknown act", async ({ db }) => {
    const id = await createContact(
      db,
      { kind: "act", id: faker.string.uuid() },
      buildContactInput(),
    );

    expect(id).toBeUndefined();
  });

  test("deletes the contacts together with their act", async ({ db }) => {
    const { id, actId } = await insertActContact(db);

    await deleteAct(db, actId);
    const contact = await getContact(db, id);

    expect(contact).toBeUndefined();
  });

  test("creates no contact for an unknown venue", async ({ db }) => {
    const id = await createContact(
      db,
      { kind: "venue", id: faker.string.uuid() },
      buildContactInput(),
    );

    expect(id).toBeUndefined();
  });

  test("deletes the contacts together with their venue", async ({ db, insertContact, root }) => {
    const { id, venueId } = await insertContact();

    await deleteVenue(db, root, venueId);
    const contact = await getContact(db, id);

    expect(contact).toBeUndefined();
  });
});

describe("contacts and their owner", () => {
  test("reports whether the contact exists", async ({ db, insertContact }) => {
    const { id, venueId, actId: _actId, ...input } = await insertContact();
    const owner = { kind: "venue", id: venueId } as const;

    const found = [
      await updateContact(db, { owner, id }, input),
      await updateContact(db, { owner, id: faker.string.uuid() }, input),
    ];

    expect(found).toStrictEqual([true, false]);
  });

  test("updates no contact through another owner", async ({ db, insertContact }) => {
    const { id, venueId: _venueId, actId: _actId, ...before } = await insertContact();
    const act = await insertAct(db);
    const elsewhere = await insertContact();

    const found = [
      await updateContact(db, { owner: { kind: "act", id: act.id }, id }, buildContactInput()),
      await updateContact(
        db,
        { owner: { kind: "venue", id: elsewhere.venueId }, id },
        buildContactInput(),
      ),
    ];
    const contact = await getContact(db, id);

    expect(found).toStrictEqual([false, false]);
    expect(contact).toMatchObject(before);
  });

  test("deletes no contact through another owner", async ({ db, insertContact }) => {
    const { id } = await insertContact();
    const act = await insertAct(db);

    await deleteContact(db, { owner: { kind: "act", id: act.id }, id });
    const contact = await getContact(db, id);

    expect(contact?.id).toBe(id);
  });
});
