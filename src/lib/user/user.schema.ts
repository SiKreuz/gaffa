import { z } from "zod";

import { bandRoles } from "#lib/enums.js";
import { checkbox, required } from "#lib/forms.js";
import { userIdSchema } from "#lib/ids.js";

export const userChangeInputSchema = z
  .object({
    id: required("userMissing").pipe(userIdSchema),
    crew: checkbox,
    logistics: checkbox,
    booking: checkbox,
    finance: checkbox,
    admin: checkbox,
  })
  .transform(({ id, crew, ...ticked }) => ({
    id,
    crew,
    roles: crew ? [] : bandRoles.filter((role) => ticked[role]),
  }));

export type UserChangeInput = z.output<typeof userChangeInputSchema>;

export const crewInputSchema = z.object({
  name: required("nameRequired"),
});

export type CrewInput = z.output<typeof crewInputSchema>;

export const mergeInputSchema = z.object({
  engineerId: userIdSchema,
  accountId: userIdSchema,
});

export type MergeInput = z.output<typeof mergeInputSchema>;
