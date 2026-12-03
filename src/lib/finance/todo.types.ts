import type { z } from "zod";

import { tourSummarySchema } from "#lib/tour/tour.types.js";

import { scopedEntrySchema } from "./finance.types";

const todoTourSchema = tourSummarySchema.omit({ gigCount: true });

export type TodoTour = z.output<typeof todoTourSchema>;

export const todoEntrySchema = scopedEntrySchema.extend({ tour: todoTourSchema.nullable() });

export type TodoEntry = z.output<typeof todoEntrySchema>;
