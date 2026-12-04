import { faker } from "@faker-js/faker/locale/en";

import type { ActInput } from "#lib/act/act.schema.js";
import { createAct } from "#lib/act/server/act.service.js";
import type { ContactInput } from "#lib/contact/contact.schema.js";
import { createAssignedContact } from "#lib/contact/server/contact.service.js";
import type { SupportActInput } from "#lib/gig/gig.schema.js";
import type { ActId } from "#lib/ids.js";
import { fakeId } from "#lib/testing/ids.js";

import type { Db } from "./db";
import { buildContactInput } from "./testing";

export const buildActInput = (overrides: Partial<ActInput> = {}): ActInput => ({
  name: `${faker.music.artist()} ${faker.string.alphanumeric(6)}`,
  city: faker.location.city(),
  link: faker.internet.url(),
  notes: faker.lorem.sentence(),
  ...overrides,
});

export const buildSupportActInput = (
  overrides: Partial<SupportActInput> = {},
): SupportActInput => ({
  actId: fakeId("act"),
  stageTime: "",
  sharesBackline: false,
  fee: null,
  ...overrides,
});

export async function insertAct(db: Db, overrides: Partial<ActInput> = {}) {
  const input = buildActInput(overrides);
  const id = await createAct(db, input);
  if (id === undefined) {
    throw new Error("insertAct needs a name no other act has");
  }
  return { id, ...input };
}

type ActContactOverrides = Partial<ContactInput> & { actId?: ActId };

export async function insertActContact(
  db: Db,
  { actId: given, ...overrides }: ActContactOverrides = {},
) {
  const actId = given ?? (await insertAct(db)).id;
  const input = buildContactInput(overrides);
  const id = await createAssignedContact(db, input, { kind: "act", id: actId });
  if (id === undefined) {
    throw new Error("insertActContact needs an existing act");
  }
  return { id, actId, owners: [{ kind: "act" as const, id: actId }], ...input };
}
