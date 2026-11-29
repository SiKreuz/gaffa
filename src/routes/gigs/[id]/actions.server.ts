import { resolve } from "$app/paths";
import { redirect } from "@sveltejs/kit";

import { fileActions } from "#lib/attachment/server/fileActions.js";
import {
  closeRequestAction,
  followedUpAction,
  onGigPage,
  venueToldAction,
} from "#lib/booking/server/requestActions.js";
import { confirmAction, venueYesAction } from "#lib/booking/server/venueYesActions.js";
import { applyChecklistTemplate } from "#lib/checklist/server/gigChecklist.service.js";
import { toggleChecklistItemAction } from "#lib/checklist/server/toggleAction.js";
import { announceAction } from "#lib/discord/server/announceAction.js";
import {
  announceRequestAction,
  withRequestPing,
  withRequestRefresh,
  withStatusNotice,
} from "#lib/discord/server/requestActions.js";
import { answerByAction } from "#lib/gig/server/answerByAction.js";
import { linkContactAction, unlinkContactAction } from "#lib/gig/server/gigContactActions.js";
import { deleteGig } from "#lib/gig/server/gigDelete.service.js";
import { memberRsvpAction, rsvpAction } from "#lib/gig/server/rsvpAction.js";
import { reopenAction, statusAction } from "#lib/gig/server/statusActions.js";
import { gigIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound, routeId } from "#lib/server/forms.js";
import { createEngineerAction } from "#lib/tech/server/engineerAction.js";
import { updateRoutes, withRoutes } from "#lib/travel/server/autoRoute.js";

import type { Actions } from "./$types";

export const gigActions = {
  rsvp: withRequestRefresh(rsvpAction),
  memberRsvp: withRequestRefresh(memberRsvpAction),
  answerBy: withRequestRefresh(answerByAction),
  toggleChecklistItem: toggleChecklistItemAction,
  applyChecklistTemplate: async ({ params }) => {
    if (!(await applyChecklistTemplate(getDb(), routeId(gigIdSchema, params.id, "gig")))) {
      notFound("gig");
    }
    return { section: "checklist", success: true as const };
  },
  linkContact: linkContactAction,
  unlinkContact: unlinkContactAction,
  announce: announceAction,
  ...fileActions("gig"),
  delete: async ({ params }) => {
    await deleteGig(getDb(), config.dataDir, routeId(gigIdSchema, params.id, "gig"));
    await updateRoutes();
    redirect(303, resolve("/"));
  },
  announceRequest: announceRequestAction,
  confirm: withRequestRefresh(withRoutes(withStatusNotice("confirmed", onGigPage(confirmAction)))),
  decline: withRequestRefresh(withRoutes(withStatusNotice("declined", statusAction("declined")))),
  cancel: withRequestRefresh(withRoutes(withStatusNotice("cancelled", statusAction("cancelled")))),
  reopen: withRequestRefresh(
    withRoutes(withStatusNotice("confirmed", withRequestPing(reopenAction))),
  ),
  followedUp: onGigPage(followedUpAction),
  closeRequest: onGigPage(withRoutes(closeRequestAction)),
  venueTold: onGigPage(venueToldAction),
  venueYes: onGigPage(withRoutes(venueYesAction)),
  createEngineer: createEngineerAction,
} satisfies Actions;
