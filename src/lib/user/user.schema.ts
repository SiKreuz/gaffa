import { z } from "zod";

import { roles } from "#lib/enums.js";
import { oneOf, required } from "#lib/forms.js";

export const userChangeInputSchema = z.object({
  id: required("userMissing"),
  role: oneOf(roles),
});

export type UserChangeInput = z.output<typeof userChangeInputSchema>;

export const crewInputSchema = z.object({
  name: required("nameRequired"),
});

export type CrewInput = z.output<typeof crewInputSchema>;

export const mergeInputSchema = z.object({
  engineerId: z.uuid(),
  accountId: z.uuid(),
});

export type MergeInput = z.output<typeof mergeInputSchema>;
