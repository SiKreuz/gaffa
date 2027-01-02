import { crewMaySee } from "#lib/attachment/attachment.js";
import { listAttachments } from "#lib/attachment/server/attachment.service.js";
import { getCrewSettlement } from "#lib/finance/server/crewSettlement.service.js";
import { listOwnEntries } from "#lib/finance/server/ledgerList.service.js";
import { getCrewGig } from "#lib/gig/server/crewGig.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import { currentDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { notFound } from "#lib/server/forms.js";
import { getSetlist } from "#lib/song/server/song.service.js";
import { withSoundEngineers } from "#lib/tech/tech.js";
import { listMembers } from "#lib/user/server/user.service.js";

export async function crewData(db: Db, gigId: GigId, userId: UserId) {
  const [gig, settlement] = await Promise.all([
    getCrewGig(db, gigId),
    getCrewSettlement(db, gigId, userId, currentDay()),
  ]);
  if (gig === undefined || settlement === undefined) {
    notFound("gig");
  }
  const { setlist, members, files, entries } = await Promise.allKeyed({
    setlist: getSetlist(db, gig.id),
    members: listMembers(db),
    files: listAttachments(db, { gigId: gig.id }),
    entries: listOwnEntries(db, userId, gig.id),
  });
  return {
    view: "crew" as const,
    gig,
    setlist,
    members,
    people: withSoundEngineers(members, gig.tech.soundEngineers),
    files: files.filter((file) => crewMaySee(file)),
    entries,
    settlement,
  };
}
