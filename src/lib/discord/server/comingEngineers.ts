import type { GigDetail } from "#lib/gig/gig.types.js";
import { engineersOut } from "#lib/gig/server/crewOffer.service.js";
import type { Reader } from "#lib/server/db.js";

export async function withComingEngineers(db: Reader, gig: GigDetail): Promise<GigDetail> {
  const out = await engineersOut(db, gig.id);
  const soundEngineers = gig.tech.soundEngineers.filter(({ id }) => !out.has(id));
  return { ...gig, tech: { ...gig.tech, soundEngineers } };
}
