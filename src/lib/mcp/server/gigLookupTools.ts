import { z } from "zod";

import { getGig, listGigsBetween } from "#lib/gig/server/gig.service.js";
import { gigIdSchema } from "#lib/ids.js";

import { gigRow, gigView } from "./gigView";
import { matching } from "./search";
import { done, refused, tool } from "./tool";

const earliest = "1900-01-01";
const latest = "2999-12-31";

const findGigs = tool({
  name: "find_gigs",
  description:
    "Lists gigs between two dates (default: all), newest first, optionally filtered by part of the title, venue or city. Shows at most 50; `truncated` says when to narrow the dates. Check here before creating a gig on a date.",
  action: "band",
  readOnly: true,
  input: z.object({
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
    query: z.string().optional(),
  }),
  run: async ({ from = earliest, to = latest, query }, { db }) => {
    const gigs = (await listGigsBetween(db, from, to)).map((gig) => gigRow(gig)).toReversed();
    return done(
      matching(gigs, query, (gig) => [gig.title, gig.venue?.name ?? "", gig.venue?.city ?? ""]),
    );
  },
});

const getGigTool = tool({
  name: "get_gig",
  description: "Shows one gig: basics, line-up, deal and who answered yes or no.",
  action: "band",
  readOnly: true,
  input: z.object({ id: gigIdSchema }),
  run: async ({ id }, { db }) => {
    const gig = await getGig(db, id);
    return gig ? done(gigView(gig)) : refused("Gig not found.");
  },
});

export const gigLookupTools = [findGigs, getGigTool];
