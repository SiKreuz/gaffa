import { error, fail, redirect } from "@sveltejs/kit";
import type { z } from "zod";

import { listContacts } from "#lib/contact/server/contact.service.js";
import {
  accommodationSchema,
  dealSchema,
  hospitalitySchema,
  parseForm,
  techSchema,
  travelSchema,
} from "#lib/forms.js";
import {
  gigBasicsInputSchema,
  lineupInputSchema,
  linkContactInputSchema,
  timetableInputSchema,
} from "#lib/gig/gig.schema.js";
import {
  deleteGig,
  getGig,
  linkContact,
  unlinkContact,
  updateAccommodation,
  updateBasics,
  updateDeal,
  updateHospitality,
  updateLineup,
  updateTech,
  updateTimetable,
  updateTravel,
} from "#lib/gig/server/gig.service.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { routeToGig } from "#lib/server/services/routing.js";
import { listSoundEngineers } from "#lib/server/services/soundEngineers.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { getSetlist, listSongs, updateSetlist } from "#lib/song/server/song.service.js";
import { setlistInputSchema } from "#lib/song/song.schema.js";
import { listTours } from "#lib/tour/server/tour.service.js";
import { listCars } from "#lib/travel/server/car.service.js";
import { listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const gig = await getGig(db, params.id);
  if (gig === undefined) error(404, "Gig nicht gefunden");
  const [venues, contacts, cars, settings, tours, soundEngineers, songs, setlist] =
    await Promise.all([
      listVenues(db),
      listContacts(db),
      listCars(db),
      getSettings(db),
      listTours(db),
      listSoundEngineers(db),
      listSongs(db),
      getSetlist(db, gig.id),
    ]);
  return { gig, venues, contacts, cars, settings, tours, soundEngineers, songs, setlist };
};

type Schema = Parameters<typeof parseForm>[0];

function section<S extends Schema>(
  name: string,
  schema: S,
  save: (id: string, data: z.output<S>) => Promise<void>,
) {
  return async ({ params, request }: { params: { id: string }; request: Request }) => {
    const result = parseForm(schema, await request.formData());
    if (!result.success) return fail(400, { section: name, ...result });
    await save(params.id, result.data);
    return { section: name, success: true as const };
  };
}

export const actions: Actions = {
  basics: section("basics", gigBasicsInputSchema, (id, data) => updateBasics(getDb(), id, data)),
  timetable: section("timetable", timetableInputSchema, (id, data) =>
    updateTimetable(getDb(), id, data.entries),
  ),
  setlist: section("setlist", setlistInputSchema, (id, data) => updateSetlist(getDb(), id, data)),
  lineup: section("lineup", lineupInputSchema, (id, data) => updateLineup(getDb(), id, data.acts)),
  tech: section("tech", techSchema, (id, data) => updateTech(getDb(), id, data)),
  deal: section("deal", dealSchema, (id, data) => updateDeal(getDb(), id, data)),
  travel: section("travel", travelSchema, (id, data) => updateTravel(getDb(), id, data)),
  hospitality: section("hospitality", hospitalitySchema, (id, data) =>
    updateHospitality(getDb(), id, data),
  ),
  accommodation: section("accommodation", accommodationSchema, (id, data) =>
    updateAccommodation(getDb(), id, data),
  ),
  route: async ({ params }) => {
    const result = await routeToGig(getDb(), { ...config, fetch }, params.id);
    if (!result.ok) return fail(400, { section: "travel", routeError: result.message });
    return { section: "travel", success: true as const };
  },
  linkContact: section("contacts", linkContactInputSchema, (id, data) =>
    linkContact(getDb(), id, data),
  ),
  unlinkContact: async ({ params, request }) => {
    const contactId = (await request.formData()).get("contactId");
    if (typeof contactId === "string") await unlinkContact(getDb(), params.id, contactId);
    return { section: "contacts", success: true as const };
  },
  delete: async ({ params }) => {
    await deleteGig(getDb(), params.id);
    redirect(303, "/");
  },
};
