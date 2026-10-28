import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { buildContactInput, test } from "#lib/server/testing.js";

import { deleteContact, getContact, listContacts, updateContact } from "./contact.service";

describe("contacts", () => {
  test("returns a contact as a DTO", async ({ db, insertContact }) => {
    const { id, ...input } = await insertContact({ notes: "Ruft abends zurück" });

    const contact = await getContact(db, id);

    expect(contact).toStrictEqual({ id, ...input });
  });

  test("updates a contact", async ({ db, insertContact }) => {
    const { id } = await insertContact();
    const input = buildContactInput();

    await updateContact(db, id, input);
    const contact = await getContact(db, id);

    expect(contact).toStrictEqual({ id, ...input });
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

  test("lists contacts by name as summaries", async ({ db, insertContact }) => {
    const zoe = await insertContact({ name: "zoe" });
    const anna = await insertContact({ name: "Anna" });

    const contacts = await listContacts(db);

    expect(contacts).toStrictEqual(
      [anna, zoe].map(({ id, name, company, phone, email }) => ({
        id,
        name,
        company,
        phone,
        email,
      })),
    );
  });
});

describe("contacts with unknown ids", () => {
  test("reports whether the contact exists", async ({ db, insertContact }) => {
    const { id, ...input } = await insertContact();
    const unknown = faker.string.uuid();

    const found = [await updateContact(db, id, input), await updateContact(db, unknown, input)];

    expect(found).toStrictEqual([true, false]);
  });
});
