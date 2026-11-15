import { resolve } from "$app/paths";
import { redirect } from "@sveltejs/kit";

import { deleteGigFileAction, uploadGigFileAction } from "#lib/attachment/server/fileActions.js";
import { applyChecklistTemplate } from "#lib/checklist/server/gigChecklist.service.js";
import { toggleChecklistItemAction } from "#lib/checklist/server/toggleAction.js";
import { announceAction } from "#lib/discord/server/announceAction.js";
import {
  announceRequestAction,
  withRequestPing,
  withRequestRefresh,
  withStatusNotice,
} from "#lib/discord/server/requestActions.js";
import { linkContactAction, unlinkContactAction } from "#lib/gig/server/gigContactActions.js";
import { deleteGig } from "#lib/gig/server/gigDelete.service.js";
import { memberRsvpAction, rsvpAction } from "#lib/gig/server/rsvpAction.js";
import { reopenAction, statusAction } from "#lib/gig/server/statusActions.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";

import type { Actions } from "./$types";

export const gigActions = {
  rsvp: withRequestRefresh(rsvpAction),
  memberRsvp: withRequestRefresh(memberRsvpAction),
  toggleChecklistItem: toggleChecklistItemAction,
  applyChecklistTemplate: async ({ params }) => {
    if (!(await applyChecklistTemplate(getDb(), params.id))) {
      notFound("gig");
    }
    return { section: "checklist", success: true as const };
  },
  linkContact: linkContactAction,
  unlinkContact: unlinkContactAction,
  announce: announceAction,
  uploadFiles: uploadGigFileAction,
  deleteFile: deleteGigFileAction,
  delete: async ({ params }) => {
    await deleteGig(getDb(), config.dataDir, params.id);
    redirect(303, resolve("/"));
  },
  announceRequest: announceRequestAction,
  confirm: withRequestRefresh(withStatusNotice("confirmed", statusAction("confirmed"))),
  decline: withRequestRefresh(withStatusNotice("declined", statusAction("declined"))),
  cancel: withRequestRefresh(withStatusNotice("cancelled", statusAction("cancelled"))),
  reopen: withRequestRefresh(withRequestPing(reopenAction)),
} satisfies Actions;
