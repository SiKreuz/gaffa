import { z } from "zod";

import { guessAttachmentKind, maxFileNameLength } from "#lib/attachment/attachment.js";
import { attachmentKinds } from "#lib/enums.js";
import { entryAccess, mayChange } from "#lib/finance/entryAccess.js";
import { listAllEntries } from "#lib/finance/server/ledgerList.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { gigIdSchema, ledgerEntryIdSchema } from "#lib/ids.js";

import { done, refused, tool } from "./tool";
import type { ToolContext } from "./tool";
import { uploadAction } from "./upload";
import { issueTicket } from "./uploadTickets";
import type { UploadTarget } from "./uploadTickets";

const fileName = z
  .string()
  .trim()
  .min(1)
  .max(maxFileNameLength)
  .describe("The name the file gets in Gaffa, with its extension (pdf, jpg, png, docx, …)");

const fileKind = z
  .enum(attachmentKinds)
  .optional()
  .describe("Guessed from the file name when left out");

const howTo =
  "Returns a link for one file: PUT the file's bytes to uploadUrl within 15 minutes (curl -sS --fail-with-body -T <file> <uploadUrl>). The link works once; files up to 25 MB.";

function linkFor({ origin, user }: ToolContext, name: string, target: UploadTarget) {
  const token = issueTicket({ userId: user.id, fileName: name, target });
  return done({ uploadUrl: `${origin}/mcp/uploads/${token}`, method: "PUT", validMinutes: 15 });
}

const uploadReceipt = tool({
  name: "upload_receipt",
  description: `Hands in the receipt (photo or PDF) of a ledger entry, replacing an earlier one. Finance for any open entry, others for their own open expenses. ${howTo}`,
  action: uploadAction.receipt,
  input: z.object({ entryId: ledgerEntryIdSchema, fileName }),
  run: async ({ entryId, fileName: name }, context) => {
    const entry = (await listAllEntries(context.db)).find(({ id }) => id === entryId);
    if (!entry) {
      return refused("Entry not found.");
    }
    const { user } = context;
    return mayChange(entryAccess(user.roles), user.id, entry)
      ? linkFor(context, name, { kind: "receipt", entryId })
      : refused("This entry is settled or not yours to change.");
  },
});

const uploadGigFile = tool({
  name: "upload_gig_file",
  description: `Adds a file (contract, rider, stage plot, invoice, other) to a gig. ${howTo}`,
  action: uploadAction.gigFile,
  input: z.object({ gigId: gigIdSchema, fileName, kind: fileKind }),
  run: async ({ gigId, fileName: name, kind }, context) =>
    (await getGig(context.db, gigId))
      ? linkFor(context, name, {
          kind: "gigFile",
          gigId,
          fileKind: kind ?? guessAttachmentKind(name),
        })
      : refused("Gig not found."),
});

const uploadBandDocument = tool({
  name: "upload_band_document",
  description: `Adds a band document (tech rider, stage plot, info sheet) under Settings. ${howTo}`,
  action: uploadAction.bandDocument,
  input: z.object({ title: z.string().trim().min(1).max(200), fileName, kind: fileKind }),
  run: ({ title, fileName: name, kind }, context) =>
    Promise.resolve(
      linkFor(context, name, {
        kind: "bandDocument",
        title,
        fileKind: kind ?? guessAttachmentKind(name),
      }),
    ),
});

export const uploadTools = [uploadReceipt, uploadGigFile, uploadBandDocument];
