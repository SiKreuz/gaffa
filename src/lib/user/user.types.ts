import { z } from "zod";

import { localeSchema } from "#lib/i18n/locale.js";
import { keys, roles } from "#lib/labels.js";

export const authUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  role: z.enum(keys(roles)),
  locale: localeSchema.nullable(),
});

export type AuthUser = z.output<typeof authUserSchema>;

export const authSchema = z.object({
  user: authUserSchema,
  session: z.object({ id: z.string(), expiresAt: z.date() }),
});

export type Auth = z.output<typeof authSchema>;

export const userSchema = authUserSchema.extend({
  active: z.boolean(),
  lastLoginAt: z.date(),
});

export type User = z.output<typeof userSchema>;

export const memberSchema = z.object({
  id: z.string(),
  name: z.string(),
});

export type Member = z.output<typeof memberSchema>;
