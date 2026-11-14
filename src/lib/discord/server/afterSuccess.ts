import { isActionFailure } from "@sveltejs/kit";

type GigEvent = { params: { id: string } };

type FollowUp = (gigId: string) => Promise<void>;

async function settle(followUp: FollowUp, gigId: string): Promise<void> {
  try {
    await followUp(gigId);
  } catch (error: unknown) {
    console.error("Discord follow-up failed", error);
  }
}

export function afterSuccess<Event extends GigEvent, Result>(
  action: (event: Event) => Promise<Result>,
  followUp: FollowUp,
  mode: "wait" | "background" = "background",
) {
  return async (event: Event): Promise<Result> => {
    const result = await action(event);
    if (!isActionFailure(result)) {
      const done = settle(followUp, event.params.id);
      if (mode === "wait") {
        await done;
      }
    }
    return result;
  };
}
