import { z } from "zod";

import { attachmentKinds } from "#lib/enums.js";
import { oneOf, validationMessage } from "#lib/forms.js";

import { fileProblem } from "./attachment";

const uploadedFile = z
  .instanceof(File, { error: validationMessage("fileRequired") })
  .superRefine((file, context) => {
    const problem = fileProblem(file);
    if (problem !== undefined) {
      context.addIssue({ code: "custom", message: problem });
    }
  });

export const attachmentInputSchema = z.object({
  kind: oneOf(attachmentKinds),
  file: uploadedFile,
});
export type AttachmentInput = z.output<typeof attachmentInputSchema>;
