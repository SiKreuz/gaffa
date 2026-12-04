import { z } from "zod";

import { toDate, toNullableDate } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { connectionSchema, oauthClientSchema } from "../oauth.types";
import type { Connection, OAuthClient } from "../oauth.types";

type ClientRow = Pick<Scalars<Models.OAuthClient>, "id" | "name" | "redirectUris">;
type GrantRow = Pick<Scalars<Models.OAuthGrant>, "id" | "createdAt" | "lastUsedAt">;

const redirectUrisSchema = z.array(z.string());

export function toOAuthClient(row: ClientRow): OAuthClient {
  const redirectUris: unknown = JSON.parse(row.redirectUris);
  return oauthClientSchema.parse({
    id: row.id,
    name: row.name,
    redirectUris: redirectUrisSchema.parse(redirectUris),
  });
}

export function toConnection(row: GrantRow, clientName: string): Connection {
  return connectionSchema.parse({
    id: row.id,
    clientName,
    createdAt: toDate(row.createdAt),
    lastUsedAt: toNullableDate(row.lastUsedAt),
  });
}
