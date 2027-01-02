import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import { migrate } from "../../../../scripts/migrate";

const contractAt = (hash: string): Promise<unknown> =>
  Bun.file(join("prisma/migrations/snapshots", hash, "contract.json")).json();

const before = "b596b373ecd62fe9d390f5488b88a1e7932577a5889d54af51ea8eedcd5a6d30";
const after = "21f06b725375b373a1b71afbd326fe2ff2fda629319d4df999d9cc5b6ce32a49";

const formerRows = `
  INSERT INTO "users" ("id", "email", "name", "deleted_at") VALUES
    ('tobi', '', 'Tobi', NULL),
    ('removed', '', 'Removed', '2026-12-01T10:00:00.000Z');
  INSERT INTO "gigs" ("id", "title", "date", "sound_engineer_id", "engineer_share", "house_engineer") VALUES
    ('automatic', 'A', '2026-11-14', 'tobi', NULL, 0),
    ('fixed', 'B', '2026-11-14', 'tobi', 120.5, 0),
    ('zero', 'C', '2026-11-14', 'tobi', 0, 0),
    ('house', 'D', '2026-11-14', 'tobi', 80, 1),
    ('former', 'E', '2026-11-14', 'removed', 99.99, 0),
    ('nobody', 'F', '2026-11-14', NULL, NULL, 0);
`;

function query(path: string, sql: string) {
  const sqlite = new DatabaseSync(path);
  const rows = sqlite.prepare(sql).all();
  sqlite.close();
  return rows.map((row) => ({ ...row }));
}

describe("the gig engineers migration", () => {
  test("moves every assigned engineer with their fixed share and keeps the gigs", async ({
    root,
  }) => {
    const path = join(root, "former.db");
    await migrate(path, await contractAt(before));
    const sqlite = new DatabaseSync(path);
    sqlite.exec(formerRows);
    sqlite.close();

    await migrate(path, await contractAt(after));

    expect(
      query(path, 'SELECT "gig_id", "user_id", "share" FROM "gig_engineers" ORDER BY "gig_id"'),
    ).toStrictEqual([
      { gig_id: "automatic", user_id: "tobi", share: null },
      { gig_id: "fixed", user_id: "tobi", share: 120.5 },
      { gig_id: "former", user_id: "removed", share: 99.99 },
      { gig_id: "house", user_id: "tobi", share: 80 },
      { gig_id: "zero", user_id: "tobi", share: 0 },
    ]);
    expect(query(path, 'SELECT "id" FROM "gigs" WHERE "house_engineer" = 1')).toStrictEqual([
      { id: "house" },
    ]);
    expect(query(path, 'SELECT "id" FROM "gigs"')).toHaveLength(6);
  });
});
