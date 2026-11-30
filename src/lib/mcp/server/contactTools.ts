import { z } from "zod";

import { contactInputSchema } from "#lib/contact/contact.schema.js";
import type { ContactOwner } from "#lib/contact/contact.types.js";
import {
  assignContact,
  createAssignedContact,
  createContact,
  getContact,
  listAllContacts,
  updateContact,
} from "#lib/contact/server/contact.service.js";
import { contactRoles } from "#lib/enums.js";
import { actIdSchema, contactIdSchema, festivalIdSchema, venueIdSchema } from "#lib/ids.js";

import { formInput, merged } from "./formInput";
import { matching } from "./search";
import { done, refused, tool } from "./tool";

const ownerSchema = z
  .discriminatedUnion("kind", [
    z.object({ kind: z.literal("venue"), id: venueIdSchema }),
    z.object({ kind: z.literal("act"), id: actIdSchema }),
    z.object({ kind: z.literal("festival"), id: festivalIdSchema }),
  ])
  .describe("The venue, band (act) or festival this contact works for");

const contactFields = {
  name: z.string(),
  phone: z.string(),
  email: z.string(),
  notes: z.string(),
  roles: z
    .array(z.enum(contactRoles))
    .describe("booker: books gigs; onSite: contact on the day; tech: sound and light"),
};

const findContacts = tool({
  name: "find_contacts",
  description:
    "Finds contacts by part of their name, phone or email, with the venues, bands and festivals they belong to.",
  action: "band",
  readOnly: true,
  input: z.object({ query: z.string().optional() }),
  run: async ({ query }, { db }) =>
    done(
      matching(await listAllContacts(db), query, (contact) => [
        contact.name,
        contact.phone,
        contact.email,
      ]),
    ),
});

const createContactTool = tool({
  name: "create_contact",
  description:
    "Creates a contact person, optionally assigned right away to a venue, band or festival. Look with find_contacts first.",
  action: "edit",
  input: z
    .object(contactFields)
    .partial()
    .required({ name: true })
    .extend({ owner: ownerSchema.optional() }),
  run: async ({ owner, ...input }, { db }) => {
    const parsed = formInput(contactInputSchema, input);
    if (!parsed.ok) {
      return parsed;
    }
    if (owner === undefined) {
      return done({ id: await createContact(db, parsed.data) });
    }
    const id = await createAssignedContact(db, parsed.data, owner);
    return id === undefined ? refused("The venue, band or festival was not found.") : done({ id });
  },
});

const updateContactTool = tool({
  name: "update_contact",
  description: "Changes the given fields of a contact; fields left out stay as they are.",
  action: "edit",
  input: z.object(contactFields).partial().extend({ id: contactIdSchema }),
  run: async ({ id, ...changes }, { db }) => {
    const current = await getContact(db, id);
    if (!current) {
      return refused("Contact not found.");
    }
    const parsed = formInput(contactInputSchema, merged(current, changes));
    if (!parsed.ok) {
      return parsed;
    }
    return (await updateContact(db, id, parsed.data))
      ? done({ id })
      : refused("Contact not found.");
  },
});

const assignContactTool = tool({
  name: "assign_contact",
  description: "Assigns an existing contact to another venue, band or festival.",
  action: "edit",
  input: z.object({ contactId: contactIdSchema, owner: ownerSchema }),
  run: async ({ contactId, owner }, { db }) => {
    const assigned = await assignContact(db, { contactId, owner: owner satisfies ContactOwner });
    return assigned
      ? done({ contactId })
      : refused("The contact or the venue, band or festival was not found.");
  },
});

export const contactTools = [findContacts, createContactTool, updateContactTool, assignContactTool];
