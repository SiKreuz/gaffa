import { z } from "zod";

import { attachmentKinds } from "#lib/enums.js";

export const attachmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(attachmentKinds),
  mimeType: z.string(),
  size: z.number().int(),
  uploadedBy: z.string().nullable(),
  createdAt: z.date(),
});
export type Attachment = z.output<typeof attachmentSchema>;

export const bandDocumentSchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.enum(attachmentKinds),
  name: z.string(),
  mimeType: z.string(),
  size: z.number().int(),
  version: z.number().int(),
  onEveryGig: z.boolean(),
  updatedAt: z.date(),
});
export type BandDocument = z.output<typeof bandDocumentSchema>;
