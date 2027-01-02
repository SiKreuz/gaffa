import { crewMaySee } from "#lib/attachment/attachment.js";
import { listAttachments } from "#lib/attachment/server/attachment.service.js";
import { getCrewSettlement } from "#lib/finance/server/crewSettlement.service.js";
import { listOwnEntries } from "#lib/finance/server/ledgerList.service.js";
import type { CrewOfGig } from "#lib/gig/crewOffer.types.js";
import { getCrewGig, isSoundEngineerOf } from "#lib/gig/server/crewGig.service.js";
import { getCrewOffer, ownCrewAnswer } from "#lib/gig/server/crewOffer.service.js";
import { currentDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { notFound } from "#lib/server/forms.js";
import { getSetlist } from "#lib/song/server/song.service.js";
import { withSoundEngineers } from "#lib/tech/tech.js";
import { listMembers } from "#lib/user/server/user.service.js";

async function offerData(db: Db, own: CrewOfGig) {
  const offer = await getCrewOffer(db, own);
  return offer === undefined ? notFound("gig") : { view: "offer" as const, offer };
}

export async function crewPage(db: Db, own: CrewOfGig) {
  const mixes = await isSoundEngineerOf(db, own.gigId, own.userId);
  return mixes ? crewData(db, own) : offerData(db, own);
}

async function crewData(db: Db, { gigId, userId }: CrewOfGig) {
  const [gig, settlement] = await Promise.all([
    getCrewGig(db, gigId),
    getCrewSettlement(db, gigId, userId, currentDay()),
  ]);
  if (gig === undefined || settlement === undefined) {
    notFound("gig");
  }
  const { setlist, members, files, entries, ownAnswer } = await Promise.allKeyed({
    setlist: getSetlist(db, gig.id),
    members: listMembers(db),
    files: listAttachments(db, { gigId: gig.id }),
    entries: listOwnEntries(db, userId, gig.id),
    ownAnswer: ownCrewAnswer(db, { gigId, userId }),
  });
  return {
    view: "crew" as const,
    gig,
    setlist,
    members,
    people: withSoundEngineers(members, gig.tech.soundEngineers),
    files: files.filter((file) => crewMaySee(file)),
    entries,
    ownAnswer,
    settlement,
  };
}
