import { z } from "zod";

import { tourIdSchema } from "#lib/ids.js";
import { createTour, listTours, updateTour } from "#lib/tour/server/tour.service.js";
import { tourInputSchema } from "#lib/tour/tour.schema.js";

import { formInput } from "./formInput";
import { matching } from "./search";
import { done, refused, tool } from "./tool";

const findTours = tool({
  name: "find_tours",
  description: "Finds tours by part of their name, with their first and last date.",
  action: "band",
  readOnly: true,
  input: z.object({ query: z.string().optional() }),
  run: async ({ query }, { db }) =>
    done(matching(await listTours(db), query, (tour) => [tour.name])),
});

const createTourTool = tool({
  name: "create_tour",
  description: "Creates a tour. Gigs join it through their tourId.",
  action: "edit",
  input: z.object({ name: z.string() }),
  run: async (input, { db }) => {
    const parsed = formInput(tourInputSchema, input);
    return parsed.ok ? done({ id: await createTour(db, parsed.data) }) : parsed;
  },
});

const renameTour = tool({
  name: "rename_tour",
  description: "Renames a tour.",
  action: "edit",
  input: z.object({ id: tourIdSchema, name: z.string() }),
  run: async ({ id, ...input }, { db }) => {
    const parsed = formInput(tourInputSchema, input);
    if (!parsed.ok) {
      return parsed;
    }
    return (await updateTour(db, id, parsed.data)) ? done({ id }) : refused("Tour not found.");
  },
});

export const tourTools = [findTours, createTourTool, renameTour];
