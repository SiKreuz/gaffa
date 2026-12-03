import { z } from "zod";

import { attachmentKinds } from "#lib/enums.js";
import { checkbox, oneOf, required, validationMessage } from "#lib/forms.js";

import { fileProblem } from "./attachment";

const uploadedFile = (allowZip: boolean) =>
  z.instanceof(File, { error: validationMessage("fileRequired") }).superRefine((file, context) => {
    const problem = fileProblem(file, { allowZip });
    if (problem !== undefined) {
      context.addIssue({ code: "custom", message: problem });
    }
  });

export const requiredUpload = uploadedFile(false);

const isEmptyField = (value: unknown) => value instanceof File && value.size === 0 && !value.name;

export const optionalUpload = z.preprocess(
  (value) => (isEmptyField(value) ? undefined : value),
  uploadedFile(false).optional(),
);

export const attachmentInputSchema = z.object({
  kind: oneOf(attachmentKinds),
  file: uploadedFile(false),
});
export type AttachmentInput = z.output<typeof attachmentInputSchema>;

export const bandDocumentInputSchema = z.object({
  title: required("titleRequired"),
  kind: oneOf(attachmentKinds),
  file: uploadedFile(true),
});
export type BandDocumentInput = z.output<typeof bandDocumentInputSchema>;

export const bandDocumentVersionInputSchema = z.object({ file: uploadedFile(true) });

export const bandDocumentToggleInputSchema = z.object({ onEveryGig: checkbox });
