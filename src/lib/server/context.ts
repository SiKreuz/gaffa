import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { config } from "./config";
import { createDb } from "./db";
import type { Db } from "./db";
import { createOidc } from "./oidc";
import type { Oidc } from "./oidc";

let db: Db | undefined;
let oidc: Oidc | undefined;

export function getDb(): Db {
  if (!db) {
    mkdirSync(config.dataDir, { recursive: true });
    db = createDb(join(config.dataDir, "gaffa.db"));
  }
  return db;
}

export function useDb(next?: Db): void {
  db = next;
}

export const redirectUri = `${config.origin}/auth/callback`;

export function getOidc(): Oidc {
  if (!config.oidcIssuer || !config.oidcClientId) {
    throw new Error("OIDC_ISSUER and OIDC_CLIENT_ID must be set");
  }
  oidc ??= createOidc({
    issuer: config.oidcIssuer,
    clientId: config.oidcClientId,
    clientSecret: config.oidcClientSecret,
    redirectUri,
  });
  return oidc;
}
