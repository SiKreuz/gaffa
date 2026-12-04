import { z } from "zod";

import { getGig, listGigsBetween } from "#lib/gig/server/gig.service.js";
import { gigIdSchema } from "#lib/ids.js";
import { toDay } from "#lib/server/clock.js";
import { listCars } from "#lib/travel/server/car.service.js";
import { can } from "#lib/user/permissions.js";

import { gigChecklist, gigRow, gigView } from "./gigView";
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
    const gigs = (await listGigsBetween(db, toDay(from), toDay(to)))
      .map((gig) => gigRow(gig))
      .toReversed();
    return done(
      matching(gigs, query, (gig) => [gig.title, gig.venue?.name ?? "", gig.venue?.city ?? ""]),
    );
  },
});

const getGigTool = tool({
  name: "get_gig",
  description:
    "Shows one gig with every section: basics, line-up, deal (incl. gemaReported), timetable, tech, travel (cars and who sits in them), hospitality, accommodation and who answered yes or no. For booking also the checklist; a derived item is done once its `section` is filled.",
  action: "band",
  readOnly: true,
  input: z.object({ id: gigIdSchema }),
  run: async ({ id }, { db, user }) => {
    const gig = await getGig(db, id);
    if (!gig) {
      return refused("Gig not found.");
    }
    const checklist = can(user.roles, "edit") ? { checklist: await gigChecklist(db, gig) } : {};
    return done({ ...gigView(gig), ...checklist });
  },
});

const listCarsTool = tool({
  name: "list_cars",
  description: "Lists the band's cars with their ids, for set_gig_travel.",
  action: "band",
  readOnly: true,
  input: z.object({}),
  run: async (_input, { db }) => done(await listCars(db)),
});

export const gigLookupTools = [findGigs, getGigTool, listCarsTool];
