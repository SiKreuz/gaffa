import { describe, expect } from "vitest";

import { deleteAct } from "#lib/act/server/act.service.js";
import { insertAct, insertActContact } from "#lib/server/actTesting.js";
import { transaction } from "#lib/server/db.js";
import { buildContactInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { deleteVenue } from "#lib/venue/server/venue.service.js";

import type { ContactOwner } from "../contact.types";
import {
  assignContact,
  createAssignedContact,
  createContact,
  deleteContact,
  getContact,
  listAllContacts,
  listContacts,
  unassignContact,
  updateContact,
} from "./contact.service";

describe("contacts", () => {
  test("returns a contact as a DTO", async ({ db, insertContact }) => {
    const { id, venueId: _venueId, ...input } = await insertContact();

    const contact = await getContact(db, id);

    expect(contact).toStrictEqual({ id, ...input });
  });

  test("reads stored legacy roles as fixed roles and drops unknown ones", async ({
    db,
    insertContact,
  }) => {
    const { id } = await insertContact();
    await transaction(db, (tx) =>
      tx.orm.Contact.where({ id }).updateFirst({
        roles: JSON.stringify(["Technik", "promoter", "Merch", "Veranstalter"]),
      }),
    );

    const contact = await getContact(db, id);

    expect(contact?.roles).toStrictEqual(["tech", "booker"]);
  });

  test("updates a contact", async ({ db, insertContact }) => {
    const { id, venueId: _venueId, owners } = await insertContact();
    const input = buildContactInput();

    const found = await updateContact(db, id, input);
    const contact = await getContact(db, id);

    expect(found).toBe(true);
    expect(contact).toStrictEqual({ id, owners, ...input });
  });

  test("reports an unknown contact on update", async ({ db }) => {
    const found = await updateContact(db, fakeId("contact"), buildContactInput());

    expect(found).toBe(false);
  });

  test("deletes a contact", async ({ db, insertContact }) => {
    const { id } = await insertContact();

    await deleteContact(db, id);
    const contact = await getContact(db, id);

    expect(contact).toBeUndefined();
  });

  test("returns undefined for an unknown contact", async ({ db }) => {
    const contact = await getContact(db, fakeId("contact"));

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
      [anna, zoe].map(({ id, owners, name, phone, email, roles }) => ({
        id,
        owners,
        name,
        phone,
        email,
        roles,
      })),
    );
  });

  test("lists every contact by name", async ({ db, insertContact }) => {
    const zoe = await insertContact({ name: "zoe" });
    const anna = await insertContact({ name: "Anna" });

    const contacts = await listAllContacts(db);

    expect(contacts.map(({ id, owners }) => ({ id, owners }))).toStrictEqual(
      [anna, zoe].map(({ id, owners }) => ({ id, owners })),
    );
  });

  test("creates a contact assigned to an act", async ({ db }) => {
    const { id, actId: _actId, ...input } = await insertActContact(db);

    const contact = await getContact(db, id);

    expect(contact).toStrictEqual({ id, ...input });
  });

  test("creates a contact without an owner", async ({ db }) => {
    const input = buildContactInput();

    const id = await createContact(db, input);
    const contact = await getContact(db, id);

    expect(contact).toStrictEqual({ id, owners: [], ...input });
  });

  test("lists the contacts of an act by name", async ({ db }) => {
    const act = await insertAct(db);
    const zoe = await insertActContact(db, { name: "zoe", actId: act.id });
    const anna = await insertActContact(db, { name: "Anna", actId: act.id });
    await insertActContact(db);

    const contacts = await listContacts(db, { kind: "act", id: act.id });

    expect(contacts.map((contact) => contact.id)).toStrictEqual([anna.id, zoe.id]);
  });

  test.for<ContactOwner>([
    { kind: "act", id: fakeId("act") },
    { kind: "venue", id: fakeId("venue") },
  ])("creates no contact for an unknown $kind", async (owner, { db }) => {
    const id = await createAssignedContact(db, buildContactInput(), owner);

    expect(id).toBeUndefined();
  });

  test("keeps the contact when its act is deleted", async ({ db }) => {
    const { id, actId } = await insertActContact(db);

    await deleteAct(db, actId);
    const contact = await getContact(db, id);

    expect(contact?.owners).toStrictEqual([]);
  });

  test("keeps the contact when its venue is deleted", async ({ db, insertContact, root }) => {
    const { id, venueId } = await insertContact();

    await deleteVenue(db, root, venueId);
    const contact = await getContact(db, id);

    expect(contact?.owners).toStrictEqual([]);
  });
});

describe("contact assignments", () => {
  test("assigns a contact to a second owner", async ({ db, insertContact }) => {
    const { id, venueId } = await insertContact();
    const act = await insertAct(db);

    const found = await assignContact(db, { owner: { kind: "act", id: act.id }, contactId: id });
    const contact = await getContact(db, id);

    expect(found).toBe(true);
    expect(contact?.owners).toStrictEqual([
      { kind: "venue", id: venueId },
      { kind: "act", id: act.id },
    ]);
  });

  test("assigns a contact only once", async ({ db, insertContact }) => {
    const { id, venueId, owners } = await insertContact();

    await assignContact(db, { owner: { kind: "venue", id: venueId }, contactId: id });
    const contact = await getContact(db, id);

    expect(contact?.owners).toStrictEqual(owners);
  });

  test("refuses an unknown contact or owner", async ({ db, insertContact }) => {
    const { id } = await insertContact();
    const act = await insertAct(db);

    const found = [
      await assignContact(db, { owner: { kind: "act", id: fakeId("act") }, contactId: id }),
      await assignContact(db, {
        owner: { kind: "act", id: act.id },
        contactId: fakeId("contact"),
      }),
    ];

    expect(found).toStrictEqual([false, false]);
  });

  test("unassigns a contact and keeps it", async ({ db, insertContact }) => {
    const { id, venueId } = await insertContact();
    const owner = { kind: "venue", id: venueId } as const;

    await unassignContact(db, { owner, contactId: id });
    await unassignContact(db, { owner, contactId: id });
    const [contact, listed] = await Promise.all([getContact(db, id), listContacts(db, owner)]);

    expect(contact?.owners).toStrictEqual([]);
    expect(listed).toStrictEqual([]);
  });
});
