import { z } from "zod";

import { optionalUpload } from "#lib/attachment/attachment.schema.js";
import { ledgerCategories, ledgerDirections } from "#lib/enums.js";
import {
  checkbox,
  hasAtMostCents,
  isoDate,
  jsonList,
  number,
  oneOf,
  optionalId,
  text,
  validationMessage,
} from "#lib/forms.js";
import type { ValidationMessage } from "#lib/forms.js";
import {
  gigIdSchema,
  ledgerEntryIdSchema,
  shareIdSchema,
  tourIdSchema,
  userIdSchema,
} from "#lib/ids.js";

import { checkKinds } from "./checks";

const maxAmount = 1_000_000;

const amount = number.pipe(
  z
    .number({ error: validationMessage("amountRequired") })
    .positive(validationMessage("amountRequired"))
    .max(maxAmount, validationMessage("amountTooLarge"))
    .refine(hasAtMostCents, validationMessage("atMostCents")),
);

export const ledgerEntryInputSchema = z.object({
  direction: oneOf(ledgerDirections),
  category: oneOf(ledgerCategories),
  amount,
  date: isoDate,
  note: text(500),
  heldById: optionalId(userIdSchema),
  receipt: optionalUpload,
  removeReceipt: checkbox,
});

export type LedgerEntryInput = z.output<typeof ledgerEntryInputSchema>;

const chosen = (message: ValidationMessage) =>
  z.string({ error: validationMessage(message) }).min(1, validationMessage(message));

const onGig = { scope: z.literal("gig"), gigId: chosen("gigRequired").pipe(gigIdSchema) };
const onTour = { scope: z.literal("tour"), tourId: chosen("tourRequired").pipe(tourIdSchema) };
const onBand = { scope: z.literal("band") };

export const entryScopeInputSchema = z.discriminatedUnion("scope", [
  z.object(onGig),
  z.object(onTour),
  z.object(onBand),
]);

export type EntryScopeInput = z.output<typeof entryScopeInputSchema>;

export const submittedEntryInputSchema = z.discriminatedUnion("scope", [
  ledgerEntryInputSchema.extend(onGig),
  ledgerEntryInputSchema.extend(onTour),
  ledgerEntryInputSchema.extend(onBand),
]);

export const settleInputSchema = z.object({
  played: jsonList(z.object({ gigId: gigIdSchema, userIds: z.array(userIdSchema) })),
  keep: checkbox,
  engineerFirst: checkbox,
});

export type SettleInput = z.output<typeof settleInputSchema>;

export const engineerShareInputSchema = z.object({
  engineerShare: number.pipe(
    z
      .number()
      .max(maxAmount, validationMessage("amountTooLarge"))
      .refine(hasAtMostCents, validationMessage("atMostCents"))
      .nullable(),
  ),
});

const payoutRefSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("entry"), id: ledgerEntryIdSchema }),
  z.object({ kind: z.literal("share"), id: shareIdSchema }),
]);

export const payoutInputSchema = z.object({ items: jsonList(payoutRefSchema) });

export type PayoutInput = z.output<typeof payoutInputSchema>;

const checkRefSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("entry"), id: ledgerEntryIdSchema }),
]);

export const checkInputSchema = z.object({
  items: jsonList(checkRefSchema),
  check: oneOf(checkKinds),
  on: checkbox,
});

export type CheckInput = z.output<typeof checkInputSchema>;
