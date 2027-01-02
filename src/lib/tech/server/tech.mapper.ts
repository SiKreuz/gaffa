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

type TechRow = Pick<Scalars<Models.Gig>, "houseEngineer" | "riderSent" | "techNotes"> & {
  backline: Scalars<Models.BacklineItem>[];
  soundEngineer: EngineerRow | null;
};

function toEngineer({ deletedAt, avatarUpdatedAt, ...row }: EngineerRow) {
  return toMember({ ...row, avatarUpdatedAt: deletedAt === null ? avatarUpdatedAt : null });
}

export function toGigTech(row: TechRow): GigTech {
  return gigTechSchema.parse({
    soundEngineer: row.soundEngineer ? toEngineer(row.soundEngineer) : null,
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
