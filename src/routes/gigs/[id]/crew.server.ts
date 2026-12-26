import { crewMaySee } from "#lib/attachment/attachment.js";
import { listAttachments } from "#lib/attachment/server/attachment.service.js";
import { listOwnEntries } from "#lib/finance/server/ledgerList.service.js";
import { getCrewGig } from "#lib/gig/server/crewGig.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";
import { notFound } from "#lib/server/forms.js";
import { getSetlist, listSongs } from "#lib/song/server/song.service.js";
import { withSoundEngineer } from "#lib/tech/tech.js";
import { listMembers } from "#lib/user/server/user.service.js";

export async function crewData(db: Reader, gigId: GigId, userId: UserId) {
  const gig = await getCrewGig(db, gigId);
  if (gig === undefined) {
    notFound("gig");
  }
  const { songs, setlist, members, files, entries } = await Promise.allKeyed({
    songs: listSongs(db),
    setlist: getSetlist(db, gig.id),
    members: listMembers(db),
    files: listAttachments(db, { gigId: gig.id }),
    entries: listOwnEntries(db, userId, gig.id),
  });
  return {
    view: "crew" as const,
    gig,
    songs,
    setlist,
    members: withSoundEngineer(members, gig.tech.soundEngineer),
    files: files.filter((file) => crewMaySee(file)),
    entries,
  };
}
