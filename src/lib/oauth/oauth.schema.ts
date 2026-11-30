import { z } from "zod";

import { oauthClientIdSchema } from "#lib/ids.js";

import { isAllowedRedirectUri } from "./oauth";

const token = z.string().min(1).max(200);

export const registrationInputSchema = z.object({
  redirect_uris: z.array(z.string().max(2000).refine(isAllowedRedirectUri)).min(1).max(5),
  client_name: z.string().trim().max(100).optional(),
});

export type RegistrationInput = z.output<typeof registrationInputSchema>;

export const authorizeRequestSchema = z.object({
  response_type: z.literal("code"),
  code_challenge: z.string().regex(/^[\w-]{43}$/u),
  code_challenge_method: z.literal("S256"),
  state: z.string().max(1000).optional(),
  resource: z.string().max(2000).optional(),
});

export const authorizeClientSchema = z.object({
  client_id: oauthClientIdSchema,
  redirect_uri: z.string().max(2000),
});

export const tokenRequestSchema = z.discriminatedUnion("grant_type", [
  z.object({
    grant_type: z.literal("authorization_code"),
    client_id: oauthClientIdSchema,
    code: token,
    redirect_uri: z.string().max(2000),
    code_verifier: z.string().max(200),
  }),
  z.object({
    grant_type: z.literal("refresh_token"),
    client_id: oauthClientIdSchema,
    refresh_token: token,
  }),
]);

export type TokenRequest = z.output<typeof tokenRequestSchema>;

export const revokeRequestSchema = z.object({ token });
