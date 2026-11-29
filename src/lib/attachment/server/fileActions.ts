import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { attachmentIdSchema, gigIdSchema, venueIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, postedId, routeId, signedInUser } from "#lib/server/forms.js";

import type { FileOwner } from "../attachment";
import { attachmentInputSchema } from "../attachment.schema";
import { createAttachment, deleteAttachment } from "./attachment.service";

type Event = RequestEvent<{ id: string }>;

type OwnerKind = "gig" | "venue";

function ownerAt(kind: OwnerKind, id: string): FileOwner {
  return kind === "gig"
    ? { gigId: routeId(gigIdSchema, id, kind) }
    : { venueId: routeId(venueIdSchema, id, kind) };
}

export function fileActions(kind: OwnerKind) {
  return {
    uploadFiles: async ({ params, request, locals }: Event) => {
      const result = parseForm(attachmentInputSchema, await request.formData());
      if (!result.success) {
        return fail(400, invalid(result, "files"));
      }
      const upload = { ...result.data, uploadedById: signedInUser(locals).id };
      if (!(await createAttachment(getDb(), config.dataDir, ownerAt(kind, params.id), upload))) {
        notFound(kind);
      }
      return { section: "files", success: true as const };
    },
    deleteFile: async ({ params, request }: Event) => {
      const id = postedId(attachmentIdSchema, await request.formData());
      await deleteAttachment(getDb(), config.dataDir, { owner: ownerAt(kind, params.id), id });
      return { section: "files", success: true as const };
    },
  };
}
