import { z } from "zod";

import { contactRoles } from "#lib/enums.js";

export const rolesSchema = z.array(z.enum(contactRoles));

export const contactOwnerKinds = ["venue", "act"] as const;

export const contactOwnerSchema = z.object({
  kind: z.enum(contactOwnerKinds),
  id: z.string(),
});

export type ContactOwner = z.output<typeof contactOwnerSchema>;

export const contactSummarySchema = z.object({
  id: z.string(),
  owners: z.array(contactOwnerSchema),
  name: z.string(),
  phone: z.string(),
  email: z.string(),
  roles: rolesSchema,
});

export type ContactSummary = z.output<typeof contactSummarySchema>;

export const contactSchema = contactSummarySchema.extend({
  notes: z.string(),
});

export type Contact = z.output<typeof contactSchema>;

export const gigContactSchema = z.object({
  roles: rolesSchema,
  contact: contactSummarySchema,
});

export type GigContact = z.output<typeof gigContactSchema>;
