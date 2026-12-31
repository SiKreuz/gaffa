import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

import { faker } from "@faker-js/faker/locale/en";
import { createSqliteControlClient } from "@prisma/orm-sqlite/control";
import { file, spawn, write } from "bun";
import { afterEach, assert, beforeEach, describe, expect, test } from "vitest";
import { z } from "zod";

import currentContract from "../prisma/contract.json" with { type: "json" };
import ref from "../prisma/migrations/app/refs/db.json" with { type: "json" };
import { migrate } from "./migrate";

const migrationsDir = join(import.meta.dirname, "../prisma/migrations");

function query(path: string, sql: string) {
  const db = new DatabaseSync(path);
  try {
    return db.prepare(sql).all();
  } finally {
    db.close();
  }
}

const manifestSchema = z.object({ from: z.string().nullable() });

async function listMigrations() {
  const entries = await readdir(join(migrationsDir, "app"));
  const names = entries.filter((entry) => /^\d/u.test(entry)).toSorted();
  return Promise.all(
    names.map(async (name) => {
      const manifest: unknown = await file(
        join(migrationsDir, "app", name, "migration.json"),
      ).json();
      return { name, from: manifestSchema.parse(manifest).from };
    }),
  );
}

async function contractBeforeNewestMigration() {
  const migrations = await listMigrations();
  const from = migrations.at(-1)?.from;
  assert(typeof from === "string");
  const contract: unknown = await file(
    join(migrationsDir, "snapshots", from, "contract.json"),
  ).json();
  return { contract, hash: from };
}

async function migrateToOlder(path: string) {
  const { contract, hash } = await contractBeforeNewestMigration();
  const client = createSqliteControlClient({ connection: path });
  const result = await client.migrate({
    contract,
    migrationsDir,
    target: { kind: "hash", hash },
    invocation: { cwd: migrationsDir, configPath: undefined, dbGiven: false },
  });
  await client.close();
  assert(result.ok);
}

async function runScript(dataDir: string) {
  const { exited, stderr, stdout } = spawn(["bun", join(import.meta.dirname, "migrate.ts")], {
    cwd: tmpdir(),
    env: { ...process.env, DATA_DIR: dataDir, FORCE_COLOR: "0" },
    stderr: "pipe",
    stdout: "pipe",
  });
  const [errors, output, exitCode] = await Promise.all([
    new Response(stderr).text(),
    new Response(stdout).text(),
    exited,
  ]);
  return { errors, exitCode, output };
}

describe("migration history", () => {
  test("never forks, since an existing database can't follow a second branch", async () => {
    const migrations = await listMigrations();

    const forks = [...Map.groupBy(migrations, ({ from }) => from).values()]
      .filter((siblings) => siblings.length > 1)
      .map((siblings) => siblings.map(({ name }) => name));

    expect(forks, "Plan the newer migration again from the older one").toStrictEqual([]);
  });

  test("ends where the reference points and the next migration starts", () => {
    expect(ref.hash, "Run `bunx vp run migrate` and commit refs/db.json").toBe(
      currentContract.storage.storageHash,
    );
  });
});

describe("migrate", () => {
  let dataDir = "";
  let path = "";

  beforeEach(async () => {
    dataDir = await mkdtemp(join(tmpdir(), "gaffa-migrate-"));
    path = join(dataDir, "gaffa.db");
  });

  afterEach(async () => {
    await rm(dataDir, { recursive: true, force: true });
  });

  test("migrates an empty database once", async () => {
    const first = await migrate(path);
    const second = await migrate(path);

    expect(first).toBeGreaterThan(0);
    expect(second).toBe(0);
    expect(query(path, "SELECT id FROM gigs")).toStrictEqual([]);
  });

  test("upgrades an older database and keeps its rows", async () => {
    await migrateToOlder(path);
    query(path, "INSERT INTO songs (id, title, duration_sec) VALUES ('song', 'Opener', 180)");

    const applied = await migrate(path);

    expect(applied).toBe(1);
    expect(query(path, "SELECT title FROM songs")).toMatchObject([{ title: "Opener" }]);
    await expect(migrate(path)).resolves.toBe(0);
  });

  test("throws when a migration fails", async () => {
    query(path, "CREATE TABLE gigs (id TEXT)");

    await expect(migrate(path)).rejects.toThrow("failed during execution");
  });

  test("creates the data directory when run as a script", async () => {
    const { exitCode, output } = await runScript(join(dataDir, "new"));

    expect(exitCode).toBe(0);
    expect(output).toMatch(/^Applied \d+ migrations/u);
  });

  test("exits with an error when a migration fails", async () => {
    query(path, "CREATE TABLE gigs (id TEXT)");

    const { errors, exitCode } = await runScript(dataDir);

    expect(exitCode).toBe(1);
    expect(errors).toMatch(/^Migration failed: Operation .+ failed during execution/u);
    expect(errors).toContain("no such column");
    expect(errors).not.toContain("node_modules");
  });

  test("names the cause when the file is not a database", async () => {
    await write(path, faker.lorem.paragraphs(20));

    const { errors, exitCode } = await runScript(dataDir);

    expect(exitCode).toBe(1);
    expect(errors).toContain("file is not a database");
  });
});
