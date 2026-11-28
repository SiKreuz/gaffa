import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, postedId } from "#lib/server/forms.js";

import { assignContactInputSchema } from "../contact.schema";
import type { ContactOwner } from "../contact.types";
import { assignContact, unassignContact } from "./contact.service";

type Event = RequestEvent<{ id: string }>;

export function contactActions(kind: ContactOwner["kind"]) {
  return {
    assignContact: async ({ params, request }: Event) => {
      const result = parseForm(assignContactInputSchema, await request.formData());
      if (!result.success) {
        return fail(400, invalid(result, "contacts"));
      }
      const owner = { kind, id: params.id };
      if (!(await assignContact(getDb(), { owner, contactId: result.data.contactId }))) {
        notFound("contact");
      }
      return { section: "contacts", success: true as const };
    },
    unassignContact: async ({ params, request }: Event) => {
      const contactId = postedId(await request.formData(), "contactId");
      await unassignContact(getDb(), { owner: { kind, id: params.id }, contactId });
      return { section: "contacts", success: true as const };
    },
  };
}
