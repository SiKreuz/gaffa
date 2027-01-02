import { z } from "zod";

import { comparisonSchema } from "./finance.types";

const crewSplitSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("preview"),
    profit: z.number(),
    bandCut: z.number(),
    shortfall: z.number(),
    cutPercent: z.number(),
    cutAfterEngineer: z.boolean(),
    units: z.number(),
    own: z
      .object({
        amount: z.number(),
        units: z.number(),
        mixed: z.number(),
        minimum: z.number().nullable(),
        fixed: z.number().nullable(),
        othersFirst: z.boolean(),
      })
      .nullable(),
  }),
  z.object({
    kind: z.literal("settled"),
    at: z.date(),
    profit: z.number(),
    bandCut: z.number(),
    shortfall: z.number(),
    own: z
      .object({ amount: z.number(), fixed: z.number().nullable(), toInvoice: z.boolean() })
      .nullable(),
  }),
]);

export type CrewSplit = z.output<typeof crewSplitSchema>;

export const crewSettlementSchema = z.object({
  booked: z.boolean(),
  over: z.boolean(),
  comparison: comparisonSchema,
  tour: z
    .object({
      name: z.string(),
      result: comparisonSchema.shape.result,
      gigs: z.number(),
      unbooked: z.number(),
    })
    .nullable(),
  split: crewSplitSchema.nullable(),
  expected: z.object({ amount: z.number().nullable(), agreed: z.boolean() }).nullable(),
});

export type CrewSettlement = z.output<typeof crewSettlementSchema>;
