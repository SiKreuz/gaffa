import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { message, notFound, signedInUser } from "#lib/server/forms.js";

import type { NoticeStatus } from "../notices";
import { afterSuccess } from "./afterSuccess";
import { announceRequest, refreshRequestMessage, sendRequestNow } from "./request.service";
import { reminderContext } from "./schedule";
import { announceStatus } from "./statusNotice.service";

type GigEvent = RequestEvent<{ id: string }>;

type ActionEvent = { params: { id: string } };

export function withRequestPing<Event extends ActionEvent, Result>(
  action: (event: Event) => Promise<Result>,
) {
  return afterSuccess(
    action,
    (gigId) => announceRequest(getDb(), gigId, reminderContext(new Date())),
    "wait",
  );
}

export function withRequestRefresh<Event extends ActionEvent, Result>(
  action: (event: Event) => Promise<Result>,
) {
  return afterSuccess(action, (gigId) =>
    refreshRequestMessage(getDb(), gigId, reminderContext(new Date())),
  );
}

export function withStatusNotice<Event extends ActionEvent & Pick<GigEvent, "locals">, Result>(
  status: NoticeStatus,
  action: (event: Event) => Promise<Result>,
) {
  return afterSuccess(action, (gigId, { locals }) =>
    announceStatus(
      getDb(),
      { gigId, status, actorName: signedInUser(locals).name },
      reminderContext(new Date()),
    ),
  );
}

export async function announceRequestAction({ params }: GigEvent) {
  const result = await sendRequestNow(getDb(), params.id, reminderContext(new Date()));
  if (result === undefined) {
    notFound("gig");
  }
  if (!result.ok) {
    return fail(400, failure(message(result.message), "announceRequest"));
  }
  return { section: "announceRequest", success: true as const };
}
