import { z } from "zod";

export const contactSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  company: z.string(),
  phone: z.string(),
  email: z.string(),
});

export type ContactSummary = z.output<typeof contactSummarySchema>;

export const contactSchema = contactSummarySchema.extend({
  notes: z.string(),
});

export type Contact = z.output<typeof contactSchema>;

export const gigContactSchema = z.object({
  role: z.string(),
  contact: contactSummarySchema,
});

export type GigContact = z.output<typeof gigContactSchema>;
