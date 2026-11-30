import { z } from "zod";

import { roles } from "#lib/enums.js";
import { localeSchema } from "#lib/i18n/locale.js";
import { sessionIdSchema, userIdSchema } from "#lib/ids.js";

export const authUserSchema = z.object({
  id: userIdSchema,
  email: z.string(),
  name: z.string(),
  roles: z.array(z.enum(roles)).min(1),
  locale: localeSchema.nullable(),
  avatarVersion: z.number().nullable(),
});

export type AuthUser = z.output<typeof authUserSchema>;

export const authSchema = z.object({
  user: authUserSchema,
  session: z.object({ id: sessionIdSchema, expiresAt: z.date() }),
});

export type Auth = z.output<typeof authSchema>;

export const userSchema = authUserSchema.extend({
  deleted: z.boolean(),
  hasAccount: z.boolean(),
  lastLoginAt: z.date(),
});

export type User = z.output<typeof userSchema>;

export const memberSchema = z.object({
  id: userIdSchema,
  name: z.string(),
  avatarVersion: z.number().nullable(),
});

export type Member = z.output<typeof memberSchema>;
