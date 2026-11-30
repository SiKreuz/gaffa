import { z } from "zod";

import { oauthClientIdSchema, oauthGrantIdSchema } from "#lib/ids.js";

export const oauthClientSchema = z.object({
  id: oauthClientIdSchema,
  name: z.string(),
  redirectUris: z.array(z.string()),
});

export type OAuthClient = z.output<typeof oauthClientSchema>;

export const connectionSchema = z.object({
  id: oauthGrantIdSchema,
  clientName: z.string(),
  createdAt: z.date(),
  lastUsedAt: z.date().nullable(),
});

export type Connection = z.output<typeof connectionSchema>;

export const consentSchema = z.object({
  clientName: z.string(),
  redirectHost: z.string(),
  fields: z.record(z.string(), z.string()),
});

export type Consent = z.output<typeof consentSchema>;
