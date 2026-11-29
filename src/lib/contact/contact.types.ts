import { z } from "zod";

import { contactRoles, gigStatuses } from "#lib/enums.js";
import {
  actIdSchema,
  contactIdSchema,
  festivalIdSchema,
  gigIdSchema,
  venueIdSchema,
} from "#lib/ids.js";

export const rolesSchema = z.array(z.enum(contactRoles));

export const contactOwnerKinds = ["venue", "act", "festival"] as const;

const venueOwnerSchema = z.object({ kind: z.literal("venue"), id: venueIdSchema });
const actOwnerSchema = z.object({ kind: z.literal("act"), id: actIdSchema });
const festivalOwnerSchema = z.object({ kind: z.literal("festival"), id: festivalIdSchema });

export const contactOwnerSchema = z.discriminatedUnion("kind", [
  venueOwnerSchema,
  actOwnerSchema,
  festivalOwnerSchema,
]);

export type ContactOwner = z.output<typeof contactOwnerSchema>;

export const contactSummarySchema = z.object({
  id: contactIdSchema,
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

const named = { name: z.string() };

const contactAssignmentSchema = z.discriminatedUnion("kind", [
  venueOwnerSchema.extend(named),
  actOwnerSchema.extend(named),
  festivalOwnerSchema.extend(named),
]);

export type ContactAssignment = z.output<typeof contactAssignmentSchema>;

export const contactListItemSchema = contactSummarySchema.extend({
  assignments: z.array(contactAssignmentSchema),
});

export type ContactListItem = z.output<typeof contactListItemSchema>;

const contactGigSchema = z.object({
  id: gigIdSchema,
  title: z.string(),
  date: z.string(),
  status: z.enum(gigStatuses),
});

export const contactDetailSchema = contactSchema.extend({
  assignments: z.array(contactAssignmentSchema),
  gigs: z.array(contactGigSchema),
});

export type ContactDetail = z.output<typeof contactDetailSchema>;
