import type { Models, Scalars } from "#lib/server/db.js";

import { soundEngineerSchema } from "../soundEngineer.types";
import type { SoundEngineer } from "../soundEngineer.types";

type SoundEngineerRow = Pick<Scalars<Models.SoundEngineer>, "id" | "name" | "phone" | "email">;

export function toSoundEngineer(row: SoundEngineerRow): SoundEngineer {
  return soundEngineerSchema.parse({
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
  });
}
