import { fail, isActionFailure } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { message, notFound } from "#lib/server/forms.js";

import { announceRequest, sendRequestNow } from "./request.service";
import { reminderContext } from "./schedule";

type GigEvent = RequestEvent<{ id: string }>;

export function withRequestPing<Result>(action: (event: GigEvent) => Promise<Result>) {
  return async (event: GigEvent): Promise<Result> => {
    const result = await action(event);
    if (!isActionFailure(result)) {
      await announceRequest(getDb(), event.params.id, reminderContext(new Date()));
    }
    return result;
  };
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
