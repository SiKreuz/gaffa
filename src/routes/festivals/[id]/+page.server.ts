import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { listAllContacts } from "#lib/contact/server/contact.service.js";
import { contactActions } from "#lib/contact/server/contactActions.js";
import { festivalInputSchema } from "#lib/festival/festival.schema.js";
import {
  deleteFestival,
  getFestival,
  updateFestival,
} from "#lib/festival/server/festival.service.js";
import { parseForm } from "#lib/forms.js";
import { festivalIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, routeId } from "#lib/server/forms.js";
import { listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";

const festivalId = (id: string) => routeId(festivalIdSchema, id, "festival");

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const [festival, venues, contactChoices] = await Promise.all([
    getFestival(db, festivalId(params.id)),
    listVenues(db),
    listAllContacts(db),
  ]);
  if (festival === undefined) {
    notFound("festival");
  }
  return { festival, venues, contactChoices };
};

export const actions: Actions = {
  ...contactActions("festival"),
  update: async ({ params, request }) => {
    const result = parseForm(festivalInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "festival"));
    }
    const updated = await updateFestival(getDb(), festivalId(params.id), result.data);
    if (updated === "nameTaken") {
      return fail(
        400,
        invalid(
          {
            errors: { name: "festivalNameTaken" },
            values: { ...result.data, venueId: result.data.venueId ?? "" },
          },
          "festival",
        ),
      );
    }
    if (!updated) {
      notFound("festival");
    }
    return { section: "festival", success: true as const };
  },
  delete: async ({ params }) => {
    await deleteFestival(getDb(), festivalId(params.id));
    redirect(303, resolve("/festivals"));
  },
};
