import { fileActions } from "#lib/attachment/server/fileActions.js";
import {
  closeRequestAction,
  followedUpAction,
  followUpOnAction,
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
import { crewAnswerAction } from "#lib/gig/server/crewAnswerAction.js";
import { deleteGigAction } from "#lib/gig/server/deleteAction.js";
import { withCurrentEstimate } from "#lib/gig/server/estimateAction.js";
import { linkContactAction, unlinkContactAction } from "#lib/gig/server/gigContactActions.js";
import { memberRsvpAction, rsvpAction } from "#lib/gig/server/rsvpAction.js";
import { reopenAction, statusAction } from "#lib/gig/server/statusActions.js";
import { gigIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { notFound, routeId } from "#lib/server/forms.js";
import { createEngineerAction } from "#lib/tech/server/engineerAction.js";
import { withRoutes } from "#lib/travel/server/autoRoute.js";

import type { Actions } from "./$types";

export const gigActions = {
  rsvp: withRequestRefresh(withCurrentEstimate(rsvpAction)),
  memberRsvp: withRequestRefresh(withCurrentEstimate(memberRsvpAction)),
  crewAnswer: withRequestRefresh(crewAnswerAction),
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
  delete: deleteGigAction,
  announceRequest: announceRequestAction,
  confirm: withRequestRefresh(withRoutes(withStatusNotice("confirmed", onGigPage(confirmAction)))),
  decline: withRequestRefresh(withRoutes(withStatusNotice("declined", statusAction("declined")))),
  cancel: withRequestRefresh(withRoutes(withStatusNotice("cancelled", statusAction("cancelled")))),
  reopen: withRequestRefresh(
    withRoutes(withStatusNotice("confirmed", withRequestPing(reopenAction))),
  ),
  followedUp: onGigPage(followedUpAction),
  followUpOn: onGigPage(followUpOnAction),
  closeRequest: onGigPage(withRoutes(closeRequestAction)),
  venueTold: onGigPage(venueToldAction),
  venueYes: onGigPage(withRoutes(venueYesAction)),
  createEngineer: createEngineerAction,
} satisfies Actions;
