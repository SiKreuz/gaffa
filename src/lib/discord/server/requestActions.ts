import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure } from "#lib/forms.js";
import { gigStatusOf } from "#lib/gig/server/gigStatus.service.js";
import { gigIdSchema } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { getDb } from "#lib/server/context.js";
import { message, notFound, routeId, signedInUser } from "#lib/server/forms.js";

import type { NoticeStatus } from "../notices";
import { afterAction, afterSuccess } from "./afterSuccess";
import { reminderContext } from "./reminderContext";
import {
  announceRequest,
  refreshOpenRequests,
  refreshRequestMessage,
  sendRequestNow,
} from "./request.service";
import { announceStatus } from "./statusNotice.service";

type GigEvent = RequestEvent<{ id: string }>;

type ActionEvent = { params: { id: string } };

export function withRequestPing<Event extends ActionEvent, Result>(
  action: (event: Event) => Promise<Result>,
) {
  return afterSuccess(
    action,
    (gigId) => announceRequest(getDb(), gigId, reminderContext(now())),
    "wait",
  );
}

export function withRequestRefresh<Event extends ActionEvent, Result>(
  action: (event: Event) => Promise<Result>,
) {
  return afterSuccess(action, (gigId) =>
    refreshRequestMessage(getDb(), gigId, reminderContext(now())),
  );
}

export function withOpenRequestsRefresh<Event, Result>(action: (event: Event) => Promise<Result>) {
  return afterAction(action, () => refreshOpenRequests(getDb(), reminderContext(now())));
}

export function withStatusNotice<Event extends ActionEvent & Pick<GigEvent, "locals">, Result>(
  status: NoticeStatus,
  action: (event: Event) => Promise<Result>,
) {
  return async (event: Event): Promise<Result> => {
    const from = await gigStatusOf(getDb(), routeId(gigIdSchema, event.params.id, "gig"));
    const announced = afterSuccess(action, (gigId, { locals }) =>
      announceStatus(
        getDb(),
        { gigId, from: from ?? null, status, actorName: signedInUser(locals).name },
        reminderContext(now()),
      ),
    );
    return announced(event);
  };
}

export async function announceRequestAction({ params }: GigEvent) {
  const id = routeId(gigIdSchema, params.id, "gig");
  const result = await sendRequestNow(getDb(), id, reminderContext(now()));
  if (result === undefined) {
    notFound("gig");
  }
  if (!result.ok) {
    return fail(400, failure(message(result.message), "announceRequest"));
  }
  return { section: "announceRequest", success: true as const };
}
