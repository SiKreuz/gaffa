import { z } from "zod";

import { contactRoles, gigStatuses } from "#lib/enums.js";

export const rolesSchema = z.array(z.enum(contactRoles));

export const contactOwnerKinds = ["venue", "act", "festival"] as const;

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

export const contactAssignmentSchema = contactOwnerSchema.extend({ name: z.string() });

export type ContactAssignment = z.output<typeof contactAssignmentSchema>;

export const contactListItemSchema = contactSummarySchema.extend({
  assignments: z.array(contactAssignmentSchema),
});

export type ContactListItem = z.output<typeof contactListItemSchema>;

const contactGigSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string(),
  status: z.enum(gigStatuses),
});

export const contactDetailSchema = contactSchema.extend({
  assignments: z.array(contactAssignmentSchema),
  gigs: z.array(contactGigSchema),
});

export type ContactDetail = z.output<typeof contactDetailSchema>;
