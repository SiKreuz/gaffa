import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, postedId, signedInUser } from "#lib/server/forms.js";
import type { NotFoundSubject } from "#lib/server/forms.js";

import type { FileOwner } from "../attachment";
import { attachmentInputSchema } from "../attachment.schema";
import { createAttachment, deleteAttachment } from "./attachment.service";

type Event = RequestEvent<{ id: string }>;

export function fileActions(ownerOf: (id: string) => FileOwner, subject: NotFoundSubject) {
  return {
    uploadFiles: async ({ params, request, locals }: Event) => {
      const result = parseForm(attachmentInputSchema, await request.formData());
      if (!result.success) {
        return fail(400, invalid(result, "files"));
      }
      const upload = { ...result.data, uploadedById: signedInUser(locals).id };
      if (!(await createAttachment(getDb(), config.dataDir, ownerOf(params.id), upload))) {
        notFound(subject);
      }
      return { section: "files", success: true as const };
    },
    deleteFile: async ({ params, request }: Event) => {
      const id = postedId(await request.formData());
      await deleteAttachment(getDb(), config.dataDir, { owner: ownerOf(params.id), id });
      return { section: "files", success: true as const };
    },
  };
}
