import { z } from "zod";

import { gigIdSchema, tourIdSchema } from "#lib/ids.js";

const zipQuerySchema = z.union([
  z
    .strictObject({ tourId: tourIdSchema })
    .transform(({ tourId }) => ({ kind: "tour" as const, tourId })),
  z
    .strictObject({ gigId: gigIdSchema })
    .transform(({ gigId }) => ({ kind: "gig" as const, gigId })),
  z
    .strictObject({ month: z.string().regex(/^\d{4}-(?:0[1-9]|1[0-2])$/u) })
    .transform(({ month }) => ({ kind: "month" as const, month })),
]);

export type ZipGroup = z.output<typeof zipQuerySchema>;

export function zipGroupOf(params: URLSearchParams): ZipGroup | undefined {
  const pairs = [...params];
  if (pairs.length !== 1) {
    return undefined;
  }
  const parsed = zipQuerySchema.safeParse(Object.fromEntries(pairs));
  return parsed.success ? parsed.data : undefined;
}
