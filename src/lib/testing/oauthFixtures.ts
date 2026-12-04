import { faker } from "@faker-js/faker/locale/en";

import { connectionSchema, consentSchema } from "#lib/oauth/oauth.types.js";
import type { Connection, Consent } from "#lib/oauth/oauth.types.js";

import { fakeId } from "./ids";

export const buildConsent = (overrides: Partial<Consent> = {}): Consent =>
  consentSchema.parse({
    clientName: faker.company.name(),
    redirectHost: faker.internet.domainName(),
    fields: {
      client_id: fakeId("oauthClient"),
      redirect_uri: `https://${faker.internet.domainName()}/callback`,
      response_type: "code",
      code_challenge: faker.string.alphanumeric(43),
      code_challenge_method: "S256",
      state: faker.string.alphanumeric(16),
    },
    ...overrides,
  });

export const buildConnection = (overrides: Partial<Connection> = {}): Connection =>
  connectionSchema.parse({
    id: fakeId("oauthGrant"),
    clientName: faker.company.name(),
    createdAt: faker.date.recent({ days: 60 }),
    lastUsedAt: faker.date.recent({ days: 3 }),
    ...overrides,
  });
