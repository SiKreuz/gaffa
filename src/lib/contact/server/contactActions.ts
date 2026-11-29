import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { contactIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, postedId } from "#lib/server/forms.js";

import { assignContactInputSchema } from "../contact.schema";
import { contactOwnerSchema } from "../contact.types";
import type { ContactOwner } from "../contact.types";
import { assignContact, unassignContact } from "./contact.service";

type Event = RequestEvent<{ id: string }>;

function ownerAt(kind: ContactOwner["kind"], id: string): ContactOwner {
  const owner = contactOwnerSchema.safeParse({ kind, id });
  if (!owner.success) {
    notFound(kind);
  }
  return owner.data;
}

export function contactActions(kind: ContactOwner["kind"]) {
  return {
    assignContact: async ({ params, request }: Event) => {
      const result = parseForm(assignContactInputSchema, await request.formData());
      if (!result.success) {
        return fail(400, invalid(result, "contacts"));
      }
      const owner = ownerAt(kind, params.id);
      if (!(await assignContact(getDb(), { owner, contactId: result.data.contactId }))) {
        notFound("contact");
      }
      return { section: "contacts", success: true as const };
    },
    unassignContact: async ({ params, request }: Event) => {
      const contactId = postedId(contactIdSchema, await request.formData(), "contactId");
      await unassignContact(getDb(), { owner: ownerAt(kind, params.id), contactId });
      return { section: "contacts", success: true as const };
    },
  };
}
