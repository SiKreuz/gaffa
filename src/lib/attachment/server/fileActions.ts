import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, postedId, signedInUser } from "#lib/server/forms.js";

import { attachmentInputSchema } from "../attachment.schema";
import { createGigAttachment, deleteAttachment } from "./attachment.service";

export async function uploadGigFileAction({
  params,
  request,
  locals,
}: RequestEvent<{ id: string }>) {
  const result = parseForm(attachmentInputSchema, await request.formData());
  if (!result.success) {
    return fail(400, invalid(result, "files"));
  }
  const uploadedById = signedInUser(locals).id;
  const upload = { ...result.data, uploadedById };
  if (!(await createGigAttachment(getDb(), config.dataDir, params.id, upload))) {
    notFound("gig");
  }
  return { section: "files", success: true as const };
}

export async function deleteGigFileAction({ params, request }: RequestEvent<{ id: string }>) {
  const id = postedId(await request.formData());
  await deleteAttachment(getDb(), config.dataDir, { gigId: params.id, id });
  return { section: "files", success: true as const };
}
