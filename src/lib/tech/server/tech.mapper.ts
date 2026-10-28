import type { Models, Scalars } from "#lib/server/db.js";
import { byPosition } from "#lib/sort.js";

import { houseEngineer } from "../tech.schema";
import type { TechInput } from "../tech.schema";
import { gigTechSchema } from "../tech.types";
import type { GigTech } from "../tech.types";
import { toSoundEngineer } from "./soundEngineer.mapper";

type TechRow = Pick<
  Scalars<Models.Gig>,
  "houseEngineer" | "riderSent" | "stagePlotSent" | "inputListSent" | "techNotes"
> & {
  backline: Scalars<Models.BacklineItem>[];
  soundEngineer: Pick<Scalars<Models.SoundEngineer>, "id" | "name" | "phone" | "email"> | null;
};

export function toGigTech(row: TechRow): GigTech {
  return gigTechSchema.parse({
    soundEngineer: row.soundEngineer ? toSoundEngineer(row.soundEngineer) : null,
    houseEngineer: row.houseEngineer === 1,
    riderSent: row.riderSent === 1,
    stagePlotSent: row.stagePlotSent === 1,
    inputListSent: row.inputListSent === 1,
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
    houseEngineer: soundEngineer === houseEngineer ? 1 : 0,
    riderSent: tech.riderSent ? 1 : 0,
    stagePlotSent: tech.stagePlotSent ? 1 : 0,
    inputListSent: tech.inputListSent ? 1 : 0,
    techNotes: tech.techNotes,
  };
}
