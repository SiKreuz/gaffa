import { isActionFailure } from "@sveltejs/kit";

import { gigIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";

type GigEvent = { params: { id: string } };

type FollowUp<Event> = (gigId: GigId, event: Event) => Promise<void>;

type Mode = "wait" | "background";

async function settle<Event>(
  followUp: (event: Event) => Promise<void>,
  event: Event,
): Promise<void> {
  try {
    await followUp(event);
  } catch (error: unknown) {
    console.error("Discord follow-up failed", error);
  }
}

export function afterAction<Event, Result>(
  action: (event: Event) => Promise<Result>,
  followUp: (event: Event) => Promise<void>,
  mode: Mode = "background",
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

export function afterSuccess<Event extends GigEvent, Result>(
  action: (event: Event) => Promise<Result>,
  followUp: FollowUp<Event>,
  mode?: Mode,
) {
  return afterAction(
    action,
    async (event) => {
      await followUp(gigIdSchema.parse(event.params.id), event);
    },
    mode,
  );
}
