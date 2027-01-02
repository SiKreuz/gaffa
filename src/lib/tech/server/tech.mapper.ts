import { overWhenRemoved } from "#lib/gig/server/dated.js";
import type { Models, Scalars } from "#lib/server/db.js";
import { byPosition } from "#lib/sort.js";
import { toMember } from "#lib/user/server/user.mapper.js";

import { houseEngineer } from "../tech.schema";
import type { TechInput } from "../tech.schema";
import { gigTechSchema } from "../tech.types";
import type { GigTech } from "../tech.types";

export type EngineerRow = Pick<
  Scalars<Models.User>,
  "id" | "name" | "email" | "avatarUpdatedAt" | "deletedAt"
>;

type TechRow = Pick<
  Scalars<Models.Gig>,
  "date" | "openUntil" | "houseEngineer" | "riderSent" | "techNotes"
> & {
  backline: Scalars<Models.BacklineItem>[];
  soundEngineer: EngineerRow | null;
};

function toEngineer(gig: TechRow) {
  if (gig.soundEngineer === null) {
    return null;
  }
  const { deletedAt, id, name, email, avatarUpdatedAt } = gig.soundEngineer;
  if (deletedAt === null) {
    return toMember({ id, name, email, avatarUpdatedAt });
  }
  return overWhenRemoved(gig, deletedAt)
    ? toMember({ id, name, email, avatarUpdatedAt: null })
    : null;
}

export function toGigTech(row: TechRow): GigTech {
  return gigTechSchema.parse({
    soundEngineer: toEngineer(row),
    houseEngineer: row.houseEngineer,
    riderSent: row.riderSent,
    techNotes: row.techNotes,
    backline: row.backline.toSorted(byPosition).map((item) => ({
      id: item.id,
      name: item.name,
      provider: item.provider,
      note: item.note,
    })),
  });
}

export function toTechRow({ soundEngineer, ...tech }: Omit<TechInput, "backline">) {
  return {
    soundEngineerId: soundEngineer === "" || soundEngineer === houseEngineer ? null : soundEngineer,
    houseEngineer: soundEngineer === houseEngineer,
    riderSent: tech.riderSent,
    techNotes: tech.techNotes,
  };
}
