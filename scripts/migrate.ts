import { mkdir } from "node:fs/promises";
import { join } from "node:path";

import { createSqliteControlClient } from "@prisma/orm-sqlite/control";

import contract from "../prisma/contract.json" with { type: "json" };

const root = join(import.meta.dirname, "..");

export async function migrate(path: string, target: unknown = contract): Promise<number> {
  const client = createSqliteControlClient({ connection: path });
  try {
    const result = await client.migrate({
      contract: target,
      migrationsDir: join(root, "prisma/migrations"),
      invocation: { cwd: root, configPath: undefined, dbGiven: false },
    });
    if (!result.ok) {
      throw result.failure;
    }
    return result.value.migrationsApplied;
  } finally {
    await client.close();
  }
}

function reason(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error);
  }
  return "why" in error && typeof error.why === "string"
    ? `${error.message}\n${error.why}`
    : error.message;
}

if (import.meta.main) {
  const { DATA_DIR: dataDir = "data" } = process.env;
  try {
    await mkdir(dataDir, { recursive: true });
    const applied = await migrate(join(dataDir, "gaffa.db"));
    await Bun.write(Bun.stdout, `Applied ${applied} migrations\n`);
  } catch (error) {
    console.error(`Migration failed: ${reason(error)}`);
    process.exitCode = 1;
  }
}
