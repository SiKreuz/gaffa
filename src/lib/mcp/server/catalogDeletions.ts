import { deleteAct, getAct } from "#lib/act/server/act.service.js";
import { deleteContact, getContact } from "#lib/contact/server/contact.service.js";
import { deleteFestival, getFestival } from "#lib/festival/server/festival.service.js";
import { actIdSchema, contactIdSchema, festivalIdSchema, venueIdSchema } from "#lib/ids.js";
import type { ActId, ContactId, FestivalId, VenueId } from "#lib/ids.js";
import { deleteVenue, getVenue } from "#lib/venue/server/venue.service.js";

import { deletion, named } from "./deletion";

const deleteVenueTool = deletion<VenueId>({
  name: "delete_venue",
  description:
    "Deletes a venue with its files and contact assignments; its gigs stay without a venue, the contacts stay.",
  id: venueIdSchema,
  find: async ({ db }, id) => named(await getVenue(db, id)),
  remove: async ({ db, dataDir }, id) => {
    await deleteVenue(db, dataDir, id);
    return null;
  },
});

const deleteActTool = deletion<ActId>({
  name: "delete_act",
  description:
    "Deletes a band with its line-up slots; gigs it headlined stay without a headliner, its contacts stay.",
  id: actIdSchema,
  find: async ({ db }, id) => named(await getAct(db, id)),
  remove: async ({ db }, id) => {
    await deleteAct(db, id);
    return null;
  },
});

const deleteContactTool = deletion<ContactId>({
  name: "delete_contact",
  description: "Deletes a contact and removes it from every venue, band, festival and gig.",
  id: contactIdSchema,
  find: async ({ db }, id) => named(await getContact(db, id)),
  remove: async ({ db }, id) => {
    await deleteContact(db, id);
    return null;
  },
});

const deleteFestivalTool = deletion<FestivalId>({
  name: "delete_festival",
  description: "Deletes a festival entry; its gigs stay without a festival.",
  id: festivalIdSchema,
  find: async ({ db }, id) => {
    const festival = await getFestival(db, id);
    return festival && { ...named(festival), startDate: festival.startDate };
  },
  remove: async ({ db }, id) => {
    await deleteFestival(db, id);
    return null;
  },
});

export const catalogDeletions = [
  deleteVenueTool,
  deleteActTool,
  deleteContactTool,
  deleteFestivalTool,
];
