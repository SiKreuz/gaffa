import { z } from "zod";

import { contactRoles } from "#lib/enums.js";
import type { ContactRole } from "#lib/enums.js";
import { jsonList, oneOf, required, text } from "#lib/forms.js";
import { actIdSchema, contactIdSchema, festivalIdSchema, venueIdSchema } from "#lib/ids.js";

import type { ContactOwner } from "./contact.types";

const contactRole = oneOf(contactRoles);

function knownRoles(list: unknown[]): ContactRole[] {
  const known = list.flatMap((item) => {
    const role = contactRole.safeParse(item);
    return role.success ? [role.data] : [];
  });
  return [...new Set(known)];
}

export const roles = jsonList(z.unknown()).transform(knownRoles);

export const contactInputSchema = z.object({
  name: required("nameRequired"),
  phone: text(100),
  email: text(200),
  notes: text(5000),
  roles,
});

export type ContactInput = z.output<typeof contactInputSchema>;

const ownerId = required("ownerRequired");

const ownerInputSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("venue"), ownerId: ownerId.pipe(venueIdSchema) }),
  z.object({ kind: z.literal("act"), ownerId: ownerId.pipe(actIdSchema) }),
  z.object({ kind: z.literal("festival"), ownerId: ownerId.pipe(festivalIdSchema) }),
]);

type OwnerInput = z.output<typeof ownerInputSchema>;

function toOwner(input: OwnerInput): ContactOwner {
  switch (input.kind) {
    case "venue": {
      return { kind: "venue", id: input.ownerId };
    }
    case "act": {
      return { kind: "act", id: input.ownerId };
    }
    case "festival": {
      return { kind: "festival", id: input.ownerId };
    }
  }
}

export const assignOwnerInputSchema = ownerInputSchema.transform(toOwner);

export const assignContactInputSchema = z.object({
  contactId: required("contactRequired").pipe(contactIdSchema),
});
