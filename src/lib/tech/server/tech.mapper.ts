import { overWhenRemoved } from "#lib/gig/server/dated.js";
import type { UserId } from "#lib/ids.js";
import type { Models, Scalars } from "#lib/server/db.js";
import { byName, byPosition } from "#lib/sort.js";
import { toMember } from "#lib/user/server/user.mapper.js";
import type { Member } from "#lib/user/user.types.js";

import { houseEngineer } from "../tech.schema";
import type { TechInput } from "../tech.schema";
import { gigTechSchema } from "../tech.types";
import type { GigTech } from "../tech.types";

type EngineerRow = Pick<
  Scalars<Models.User>,
  "id" | "name" | "email" | "avatarUpdatedAt" | "deletedAt"
>;

export type EngineerLinkRow = Pick<Scalars<Models.GigEngineer>, "userId" | "share"> & {
  user: EngineerRow | null;
};

type TechRow = Pick<
  Scalars<Models.Gig>,
  "date" | "openUntil" | "houseEngineer" | "riderSent" | "techNotes"
> & {
  backline: Scalars<Models.BacklineItem>[];
  engineers: EngineerLinkRow[];
};

function toEngineer(gig: TechRow, engineer: EngineerRow | null): Member[] {
  if (engineer === null) {
    return [];
  }
  const { deletedAt, id, name, email, avatarUpdatedAt } = engineer;
  if (deletedAt === null) {
    return [toMember({ id, name, email, avatarUpdatedAt })];
  }
  return overWhenRemoved(gig, deletedAt)
    ? [toMember({ id, name, email, avatarUpdatedAt: null })]
    : [];
}

export function toGigTech(row: TechRow): GigTech {
  return gigTechSchema.parse({
    soundEngineers: row.engineers.flatMap((link) => toEngineer(row, link.user)).toSorted(byName),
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

export function chosenEngineers(choice: TechInput["soundEngineer"]): UserId[] {
  return choice === "" || choice === houseEngineer ? [] : [choice];
}

export function toTechRow({ soundEngineer, ...tech }: Omit<TechInput, "backline">) {
  return {
    houseEngineer: soundEngineer === houseEngineer,
    riderSent: tech.riderSent,
    techNotes: tech.techNotes,
  };
}
