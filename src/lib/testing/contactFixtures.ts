import { faker } from "@faker-js/faker/locale/en";

import { contactListItemSchema } from "#lib/contact/contact.types.js";
import type { ContactListItem } from "#lib/contact/contact.types.js";

import { buildContact } from "./fixtures";

export const buildContactListItem = (overrides: Partial<ContactListItem> = {}): ContactListItem => {
  const assignments = overrides.assignments ?? [
    { kind: "venue" as const, id: faker.string.uuid(), name: faker.company.name() },
  ];
  return contactListItemSchema.parse({
    ...buildContact(),
    owners: assignments.map(({ kind, id }) => ({ kind, id })),
    assignments,
    ...overrides,
  });
};
