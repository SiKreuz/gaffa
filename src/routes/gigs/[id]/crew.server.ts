import { crewMaySee } from "#lib/attachment/attachment.js";
import { listAttachments } from "#lib/attachment/server/attachment.service.js";
import { getCrewSettlement } from "#lib/finance/server/crewSettlement.service.js";
import { listOwnEntries } from "#lib/finance/server/ledgerList.service.js";
import type { CrewOfGig } from "#lib/gig/crewOffer.types.js";
import { toCrewGig } from "#lib/gig/server/crewGig.mapper.js";
import { isSoundEngineerOf } from "#lib/gig/server/crewGig.service.js";
import { getCrewOffer, ownCrewAnswer } from "#lib/gig/server/crewOffer.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { currentDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { notFound } from "#lib/server/forms.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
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
  const [detail, settings, members] = await Promise.all([
    getGig(db, gigId),
    getSettings(db),
    listMembers(db),
  ]);
  if (detail === undefined) {
    notFound("gig");
  }
  const { setlist, files, entries, ownAnswer, settlement } = await Promise.allKeyed({
    setlist: getSetlist(db, gigId),
    files: listAttachments(db, { gigId }),
    entries: listOwnEntries(db, userId, gigId),
    ownAnswer: ownCrewAnswer(db, { gigId, userId }),
    settlement: getCrewSettlement(db, { gig: detail, settings, members }, userId, currentDay()),
  });
  return {
    view: "crew" as const,
    gig: toCrewGig(detail, settings),
    setlist,
    members,
    people: withSoundEngineers(members, detail.tech.soundEngineers),
    files: files.filter((file) => crewMaySee(file)),
    entries,
    ownAnswer,
    settlement,
  };
}
