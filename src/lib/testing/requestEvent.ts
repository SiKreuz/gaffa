import { AsyncLocalStorage } from "node:async_hooks";

import type { RequestEvent } from "@sveltejs/kit";

const current = new AsyncLocalStorage<RequestEvent>();

export function getRequestEvent(): RequestEvent {
  const event = current.getStore();
  if (event === undefined) {
    throw new Error("getRequestEvent is only available in unit tests that use routeTesting.ts");
  }
  return event;
}

export function duringRequest<R>(event: RequestEvent, run: () => R): R {
  return current.run(event, run);
}
