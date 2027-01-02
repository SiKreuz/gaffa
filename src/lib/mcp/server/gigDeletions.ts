import { getGig } from "#lib/gig/server/gig.service.js";
import { deleteGig } from "#lib/gig/server/gigDelete.service.js";
import { gigIdSchema, tourIdSchema } from "#lib/ids.js";
import type { GigId, TourId } from "#lib/ids.js";
import { getTour } from "#lib/tour/server/tour.service.js";
import { deleteTourAndReroute } from "#lib/tour/server/tourDelete.service.js";

import { deletion, named } from "./deletion";

const hasEntries = (subject: "gig" | "tour") =>
  `The ${subject} has ledger entries or its books are settled (also when its tour is settled). Ask the user before deleting its entries with delete_ledger_entry; settled books must be reopened in the Gaffa app first.`;

const deleteTourTool = deletion<TourId>({
  name: "delete_tour",
  description:
    "Deletes a tour; its gigs stay as single gigs. Refused while the tour has ledger entries of its own or is settled.",
  id: tourIdSchema,
  find: async ({ db }, id) => named(await getTour(db, id)),
  remove: async ({ db, routes }, id) =>
    (await deleteTourAndReroute(db, id, routes.updateRoutes)) === "hasEntries"
      ? hasEntries("tour")
      : null,
});

const deleteGigTool = deletion<GigId>({
  name: "delete_gig",
  description:
    "Deletes a gig or request with everything on it (answers, timetable, files, travel). Refused while it has ledger entries or is settled.",
  id: gigIdSchema,
  find: async ({ db }, id) => {
    const gig = await getGig(db, id);
    return gig && { id: gig.id, title: gig.basics.title, date: gig.basics.date };
  },
  remove: async ({ db, dataDir, routes }, id) => {
    if ((await deleteGig(db, dataDir, id)) === "hasEntries") {
      return hasEntries("gig");
    }
    await routes.updateRoutes();
    return null;
  },
});

export const gigDeletions = [deleteTourTool, deleteGigTool];
