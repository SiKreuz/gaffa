import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { bandDocumentIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, postedId, signedInUser } from "#lib/server/forms.js";

import {
  bandDocumentInputSchema,
  bandDocumentToggleInputSchema,
  bandDocumentVersionInputSchema,
} from "../attachment.schema";
import {
  addBandDocument,
  deleteBandDocument,
  replaceBandDocument,
  setBandDocumentOnEveryGig,
} from "./bandDocument.service";

const section = "bandDocuments";

export const bandDocumentActions = {
  addBandDocument: async ({ request, locals }: RequestEvent) => {
    const result = parseForm(bandDocumentInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, section));
    }
    const updatedById = signedInUser(locals).id;
    await addBandDocument(getDb(), config.dataDir, { ...result.data, updatedById });
    return { section, success: true as const };
  },
  replaceBandDocument: async ({ request, locals }: RequestEvent) => {
    const formData = await request.formData();
    const id = postedId(bandDocumentIdSchema, formData);
    const result = parseForm(bandDocumentVersionInputSchema, formData);
    if (!result.success) {
      return fail(400, invalid(result, id));
    }
    const version = { ...result.data, updatedById: signedInUser(locals).id };
    if (!(await replaceBandDocument(getDb(), config.dataDir, id, version))) {
      notFound("bandDocument");
    }
    return { section: id, success: true as const };
  },
  toggleBandDocument: async ({ request }: RequestEvent) => {
    const formData = await request.formData();
    const id = postedId(bandDocumentIdSchema, formData);
    const result = parseForm(bandDocumentToggleInputSchema, formData);
    if (!result.success) {
      return fail(400, invalid(result, id));
    }
    if (!(await setBandDocumentOnEveryGig(getDb(), id, result.data.onEveryGig))) {
      notFound("bandDocument");
    }
    return { section: id, success: true as const };
  },
  deleteBandDocument: async ({ request }: RequestEvent) => {
    const id = postedId(bandDocumentIdSchema, await request.formData());
    await deleteBandDocument(getDb(), config.dataDir, id);
    return { section, success: true as const };
  },
};
