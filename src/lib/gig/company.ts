import type { UserId } from "#lib/ids.js";
import { comingIds } from "#lib/rsvp/roster.js";
import { withSoundEngineers } from "#lib/tech/tech.js";
import type { Member } from "#lib/user/user.types.js";

import type { GigDetail } from "./gig.types";

export type GigCompany = { coming: UserId[]; people: Member[] };

export function gigCompany(
  gig: Pick<GigDetail, "rsvps"> & { tech: Pick<GigDetail["tech"], "soundEngineers"> },
  members: readonly Member[],
): GigCompany {
  return {
    coming: comingIds(gig.rsvps, gig.tech.soundEngineers),
    people: withSoundEngineers(members, gig.tech.soundEngineers),
  };
}
