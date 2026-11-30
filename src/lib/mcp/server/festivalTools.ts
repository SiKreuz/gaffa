import { z } from "zod";

import { festivalInputSchema } from "#lib/festival/festival.schema.js";
import {
  createFestival,
  getFestival,
  listFestivals,
  updateFestival,
} from "#lib/festival/server/festival.service.js";
import { festivalIdSchema, venueIdSchema } from "#lib/ids.js";

import { formInput, merged } from "./formInput";
import { matching } from "./search";
import { done, refused, tool } from "./tool";

const festivalFields = {
  name: z.string().describe("Festival name without the year"),
  startDate: z.iso.date().describe("First festival day, YYYY-MM-DD"),
  endDate: z.iso.date().describe("Last festival day, YYYY-MM-DD"),
  venueId: venueIdSchema.nullable().describe("The festival site, a venue id from find_venues"),
  link: z.string(),
  notes: z.string(),
};

const nameTaken =
  "A festival with this name already exists in that year; use find_festivals to get its id.";

const findFestivals = tool({
  name: "find_festivals",
  description:
    "Finds festivals by part of their name or city. A festival is one entry per name and year.",
  action: "band",
  readOnly: true,
  input: z.object({ query: z.string().optional() }),
  run: async ({ query }, { db }) =>
    done(matching(await listFestivals(db), query, (festival) => [festival.name, festival.city])),
});

const createFestivalTool = tool({
  name: "create_festival",
  description: "Creates a festival for one year with its first and last day.",
  action: "edit",
  input: z
    .object(festivalFields)
    .partial()
    .required({ name: true, startDate: true, endDate: true }),
  run: async (input, { db }) => {
    const parsed = formInput(festivalInputSchema, input);
    if (!parsed.ok) {
      return parsed;
    }
    const id = await createFestival(db, parsed.data);
    return id === undefined ? refused(nameTaken) : done({ id });
  },
});

const updateFestivalTool = tool({
  name: "update_festival",
  description: "Changes the given fields of a festival; fields left out stay as they are.",
  action: "edit",
  input: z.object(festivalFields).partial().extend({ id: festivalIdSchema }),
  run: async ({ id, ...changes }, { db }) => {
    const current = await getFestival(db, id);
    if (!current) {
      return refused("Festival not found.");
    }
    const parsed = formInput(festivalInputSchema, merged(current, changes));
    if (!parsed.ok) {
      return parsed;
    }
    const saved = await updateFestival(db, id, parsed.data);
    if (saved === "nameTaken") {
      return refused(nameTaken);
    }
    return saved ? done({ id }) : refused("Festival not found.");
  },
});

export const festivalTools = [findFestivals, createFestivalTool, updateFestivalTool];
