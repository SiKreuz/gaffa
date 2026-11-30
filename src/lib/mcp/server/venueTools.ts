import { z } from "zod";

import { venueIdSchema } from "#lib/ids.js";
import { prepareVenueInBackground, rerouteAround } from "#lib/travel/server/autoRoute.js";
import { createVenue, getVenue, listVenues, updateVenue } from "#lib/venue/server/venue.service.js";
import { venueInputSchema } from "#lib/venue/venue.schema.js";

import { formInput, merged } from "./formInput";
import { matching } from "./search";
import { done, refused, tool } from "./tool";

const venueFields = {
  name: z.string().describe("Name of the venue or club"),
  address: z.string().describe("Street and number, from a search_address result"),
  postalCode: z.string(),
  city: z.string(),
  lat: z.number().describe("Latitude of the same search_address result"),
  lon: z.number().describe("Longitude of the same search_address result"),
  capacity: z.int().nonnegative().nullable(),
  website: z.string(),
  loadIn: z.string().describe("Load-in notes: access, parking, stairs"),
  stage: z.string().describe("Stage size, e.g. 6x4m"),
  notes: z.string(),
};

const venueInput = z.object(venueFields).partial().required({ name: true });

const venueChange = z.object(venueFields).partial().extend({ id: venueIdSchema });

const addressHint =
  "An address must come from search_address (address, postalCode, city, lat, lon of one result); leave them out if unknown.";

const pickAgain = "Pick the address with search_address and pass all of its fields.";

const addressFields = ["address", "postalCode", "city"] as const;

function checked(values: Record<string, unknown>) {
  const parsed = formInput(venueInputSchema, values);
  return parsed.ok || !parsed.error.includes("address:")
    ? parsed
    : refused(`${parsed.error}. ${pickAgain}`);
}

function moved(changes: Partial<Record<string, unknown>>): Record<string, unknown> {
  const readdressed = addressFields.some((field) => changes[field] !== undefined);
  const located = changes.lat !== undefined && changes.lon !== undefined;
  return readdressed && !located ? { lat: null, lon: null } : {};
}

const findVenues = tool({
  name: "find_venues",
  description:
    "Finds venues by part of their name or city. Always look here before creating a venue to avoid duplicates.",
  action: "band",
  readOnly: true,
  input: z.object({ query: z.string().optional() }),
  run: async ({ query }, { db }) =>
    done(matching(await listVenues(db), query, (venue) => [venue.name, venue.city])),
});

const createVenueTool = tool({
  name: "create_venue",
  description: `Creates a venue. ${addressHint}`,
  action: "edit",
  input: venueInput,
  run: async (input, { db }) => {
    const parsed = checked(input);
    if (!parsed.ok) {
      return parsed;
    }
    const id = await createVenue(db, parsed.data);
    prepareVenueInBackground(id);
    return done({ id });
  },
});

const updateVenueTool = tool({
  name: "update_venue",
  description: `Changes the given fields of a venue; fields left out stay as they are, capacity null clears it. ${addressHint} A changed address needs new lat and lon from the same result.`,
  action: "edit",
  input: venueChange,
  run: async ({ id, ...changes }, { db }) => {
    const current = await getVenue(db, id);
    if (!current) {
      return refused("Venue not found.");
    }
    const parsed = checked(merged({ ...current, ...moved(changes) }, changes));
    if (!parsed.ok) {
      return parsed;
    }
    const saved = await updateVenue(db, id, parsed.data);
    if (saved === false) {
      return refused("Venue not found.");
    }
    if (saved.moved) {
      prepareVenueInBackground(id);
      await rerouteAround(id);
    }
    return done({ id });
  },
});

export const venueTools = [findVenues, createVenueTool, updateVenueTool];
