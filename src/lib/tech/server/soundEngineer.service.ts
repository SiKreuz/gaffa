import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";

import type { SoundEngineerInput } from "../soundEngineer.schema";
import type { SoundEngineer } from "../soundEngineer.types";
import { toSoundEngineer } from "./soundEngineer.mapper";

export function createSoundEngineer(db: Db, input: SoundEngineerInput): Promise<string> {
  return transaction(db, async (tx) => {
    const id = newId();
    await tx.orm.SoundEngineer.create({ id, ...input });
    return id;
  });
}

export function updateSoundEngineer(
  db: Db,
  id: string,
  input: SoundEngineerInput,
): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.SoundEngineer.where({ id }).update(input)) !== null,
  );
}

export async function archiveSoundEngineer(db: Db, id: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.SoundEngineer.where({ id }).update({ active: 0 }));
}

export async function listSoundEngineers(db: Reader): Promise<SoundEngineer[]> {
  const rows = await db.orm.SoundEngineer.where({ active: 1 })
    .select("id", "name", "phone", "email")
    .all();
  return rows.map((row) => toSoundEngineer(row)).toSorted(byName);
}
