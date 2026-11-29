import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { listActs } from "#lib/act/server/act.service.js";
import { assignOwnerInputSchema, contactInputSchema } from "#lib/contact/contact.schema.js";
import {
  assignContact,
  deleteContact,
  hasContact,
  getContactDetail,
  unassignContact,
  updateContact,
} from "#lib/contact/server/contact.service.js";
import { listFestivals } from "#lib/festival/server/festival.service.js";
import { parseForm } from "#lib/forms.js";
import { contactIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, routeId } from "#lib/server/forms.js";
import { listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";

const contactId = (id: string) => routeId(contactIdSchema, id, "contact");

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const [contact, venues, acts, festivals] = await Promise.all([
    getContactDetail(db, contactId(params.id)),
    listVenues(db),
    listActs(db),
    listFestivals(db),
  ]);
  if (contact === undefined) {
    notFound("contact");
  }
  return { contact, venues, acts, festivals };
};

async function postedOwner(request: Request) {
  return parseForm(assignOwnerInputSchema, await request.formData());
}

export const actions: Actions = {
  update: async ({ params, request }) => {
    const result = parseForm(contactInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "contact"));
    }
    if (!(await updateContact(getDb(), contactId(params.id), result.data))) {
      notFound("contact");
    }
    return { section: "contact", success: true as const };
  },
  assign: async ({ params, request }) => {
    const result = await postedOwner(request);
    if (!result.success) {
      return fail(400, invalid(result, "assignments"));
    }
    const owner = result.data;
    const id = contactId(params.id);
    if (!(await assignContact(getDb(), { owner, contactId: id }))) {
      notFound((await hasContact(getDb(), id)) ? owner.kind : "contact");
    }
    return { section: "assignments", success: true as const };
  },
  unassign: async ({ params, request }) => {
    const result = await postedOwner(request);
    if (result.success) {
      await unassignContact(getDb(), { owner: result.data, contactId: contactId(params.id) });
    }
    return { section: "assignments", success: true as const };
  },
  delete: async ({ params }) => {
    await deleteContact(getDb(), contactId(params.id));
    redirect(303, resolve("/contacts"));
  },
};
