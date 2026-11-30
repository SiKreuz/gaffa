import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createSqliteControlClient } from "@prisma/orm-sqlite/control";
import type { TestProject } from "vitest/node";

import contractJson from "../../../prisma/contract.json" with { type: "json" };

declare module "vitest" {
  // oxlint-disable-next-line typescript/consistent-type-definitions -- module augmentation needs an interface
  interface ProvidedContext {
    migratedDb: string;
  }
}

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

export default async function setup(project: TestProject) {
  const root = await mkdtemp(join(tmpdir(), "gaffa-migrated-"));
  const path = join(root, "migrated.db");
  await migrate(path);
  project.provide("migratedDb", path);
  return () => rm(root, { recursive: true, force: true });
}
