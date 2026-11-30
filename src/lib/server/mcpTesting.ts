import { faker } from "@faker-js/faker";
import { assert } from "vitest";
import { z } from "zod";

import type { BandRole } from "#lib/enums.js";
import type { UserId } from "#lib/ids.js";
import { tools } from "#lib/mcp/server/tools.js";
import { storedRoles } from "#lib/user/roles.js";
import { getAuthUser, upsertUserFromClaims } from "#lib/user/server/user.service.js";
import type { AuthUser } from "#lib/user/user.types.js";

import { transaction } from "./db";
import type { Db } from "./db";
import { connectedClient } from "./oauthTesting";

export async function insertMember(db: Db, roles: BandRole[] = []): Promise<AuthUser> {
  const user = await upsertUserFromClaims(db, {
    sub: faker.string.uuid(),
    email: faker.internet.email(),
    name: faker.person.fullName(),
  });
  await transaction(db, (tx) =>
    tx.orm.User.where({ id: user.id }).update({ roles: storedRoles(roles) }),
  );
  const member = await getAuthUser(db, user.id);
  assert(member);
  return member;
}

export async function accessTokenFor(db: Db, userId: UserId): Promise<string> {
  const { tokens } = await connectedClient(db, userId);
  return tokens.accessToken;
}

export function toolContext(
  db: Db,
  user: AuthUser,
  fetch: typeof globalThis.fetch = globalThis.fetch,
) {
  return {
    db,
    user,
    dataDir: "",
    origin: "https://gaffa.example",
    addressSearch: { addressSearchUrl: "https://photon.example", fetch },
  };
}

const createdSchema = z.object({ id: z.string() });

export function createdId<S extends z.ZodType>(schema: S, data: unknown): z.output<S> {
  return schema.parse(createdSchema.parse(data).id);
}

const uploadLinkSchema = z.object({ uploadUrl: z.url() });

export function uploadTokenOf(data: unknown): string {
  const token = uploadLinkSchema.parse(data).uploadUrl.split("/").at(-1);
  assert(token !== undefined);
  return token;
}

export async function callAs(db: Db, roles: BandRole[], name: string, args: object) {
  const found = tools.find((candidate) => candidate.name === name);
  assert(found);
  const user = await insertMember(db, roles);
  return found.call(args, toolContext(db, user));
}
