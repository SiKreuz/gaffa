import { z } from "zod";

import { gigChoiceSchema } from "#lib/gig/gig.types.js";
import { invoiceIdSchema, shareIdSchema, userIdSchema } from "#lib/ids.js";
import { tourSchema } from "#lib/tour/tour.types.js";

const personSchema = z.object({ id: userIdSchema, name: z.string() });

const shareScopeSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("gig"), gig: gigChoiceSchema }),
  z.object({ kind: z.literal("tour"), tour: tourSchema }),
]);

export type ShareScope = z.output<typeof shareScopeSchema>;

export const shareLineSchema = z.object({
  id: shareIdSchema,
  person: personSchema,
  amount: z.number(),
  scope: shareScopeSchema,
  invoiceId: invoiceIdSchema.nullable(),
  paidAt: z.date().nullable(),
});

export type ShareLine = z.output<typeof shareLineSchema>;

export const invoiceSchema = z.object({
  id: invoiceIdSchema,
  person: personSchema,
  createdAt: z.date(),
  file: z.object({ name: z.string(), mimeType: z.string(), size: z.number() }),
  filedAt: z.date().nullable(),
  bookedAt: z.date().nullable(),
  settledAt: z.date().nullable(),
  shares: z.array(shareLineSchema.pick({ id: true, amount: true, scope: true })),
});

export type Invoice = z.output<typeof invoiceSchema>;
