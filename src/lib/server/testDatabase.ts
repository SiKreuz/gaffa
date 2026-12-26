import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createSqliteControlClient } from "@prisma/orm-sqlite/control";

import contractJson from "../../../prisma/contract.json" with { type: "json" };

async function migrate(path: string) {
  const client = createSqliteControlClient({ connection: path });
  try {
    const result = await client.migrate({
      contract: contractJson,
      migrationsDir: join(process.cwd(), "prisma/migrations"),
      connection: path,
      invocation: { cwd: process.cwd(), configPath: undefined, dbGiven: false },
    });
    if (!result.ok) {
      throw result.failure;
    }
  } finally {
    await client.close();
  }
}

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
