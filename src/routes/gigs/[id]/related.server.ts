import { listActs } from "#lib/act/server/act.service.js";
import { listGigFiles } from "#lib/attachment/server/attachment.service.js";
import { listSameDateOptions } from "#lib/booking/server/booking.service.js";
import { listFestivals } from "#lib/festival/server/festival.service.js";
import { listGigEntries } from "#lib/finance/server/ledgerList.service.js";
import { getSettlement } from "#lib/finance/server/settle.service.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import { listGigContactChoices } from "#lib/gig/server/gigContact.service.js";
import { removedYesSayers } from "#lib/gig/server/rsvp.service.js";
import { currentDay } from "#lib/server/clock.js";
import type { Reader } from "#lib/server/db.js";
import type { Settings } from "#lib/settings/settings.types.js";

export async function relatedData(db: Reader, gig: GigDetail, settings: Settings) {
  const { files, sameDateOptions, acts, festivals, contacts, ledger, settlement, removed } =
    await Promise.allKeyed({
      files: listGigFiles(db, gig),
      sameDateOptions: listSameDateOptions(db, settings, gig, currentDay()),
      acts: listActs(db),
      festivals: listFestivals(db),
      contacts: listGigContactChoices(db, gig.basics),
      ledger: listGigEntries(db, gig.id),
      settlement: getSettlement(db, { gigId: gig.id }),
      removed: removedYesSayers(db, [gig.id]),
    });
  const formerPlayers = removed.get(gig.id) ?? [];
  return {
    ...files,
    sameDateOptions,
    acts,
    festivals,
    contacts,
    ledger,
    settlement,
    formerPlayers,
  };
}
