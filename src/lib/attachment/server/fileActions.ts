import type { RequestEvent } from "@sveltejs/kit";

import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { postedId } from "#lib/server/forms.js";

import { deleteAttachment } from "./attachment.service";

export async function deleteGigFileAction({ params, request }: RequestEvent<{ id: string }>) {
  const id = postedId(await request.formData());
  await deleteAttachment(getDb(), config.dataDir, { gigId: params.id, id });
  return { section: "files", success: true as const };
}
