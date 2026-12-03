import { gigIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { routeId } from "#lib/server/forms.js";

import { keepingEstimateCurrent } from "./frozenEstimate.service";

export function withCurrentEstimate<Call extends { params: { id: string } }, Result>(
  action: (call: Call) => Promise<Result>,
) {
  return (call: Call): Promise<Result> =>
    keepingEstimateCurrent(getDb(), routeId(gigIdSchema, call.params.id, "gig"), () =>
      action(call),
    );
}
