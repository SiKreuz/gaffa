import { z } from "zod";

import { roles } from "#lib/enums.js";
import { oneOf, required } from "#lib/forms.js";
import { userIdSchema } from "#lib/ids.js";

export const userChangeInputSchema = z.object({
  id: required("userMissing").pipe(userIdSchema),
  role: oneOf(roles),
});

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
