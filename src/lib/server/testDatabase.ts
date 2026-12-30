import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { migrate } from "../../../scripts/migrate";

async function createMigratedDb(): Promise<Uint8Array> {
  const root = await mkdtemp(join(tmpdir(), "gaffa-migrated-"));
  try {
    const path = join(root, "migrated.db");
    await migrate(path);
    return await readFile(path);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

let migrated: Promise<Uint8Array> | undefined;

export function migratedDb(): Promise<Uint8Array> {
  migrated ??= createMigratedDb();
  return migrated;
}
