import { isActionFailure } from "@sveltejs/kit";

import { gigIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";

type GigEvent = { params: { id: string } };

type FollowUp<Event> = (gigId: GigId, event: Event) => Promise<void>;

async function settle<Event extends GigEvent>(
  followUp: FollowUp<Event>,
  event: Event,
): Promise<void> {
  try {
    await followUp(gigIdSchema.parse(event.params.id), event);
  } catch (error: unknown) {
    console.error("Discord follow-up failed", error);
  }
}

export function afterSuccess<Event extends GigEvent, Result>(
  action: (event: Event) => Promise<Result>,
  followUp: FollowUp<Event>,
  mode: "wait" | "background" = "background",
) {
  return async (event: Event): Promise<Result> => {
    const result = await action(event);
    if (!isActionFailure(result)) {
      const done = settle(followUp, event);
      if (mode === "wait") {
        await done;
      }
    }
    return result;
  };
}
