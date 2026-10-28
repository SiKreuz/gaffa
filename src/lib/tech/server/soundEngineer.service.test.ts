import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { buildSoundEngineerInput, test } from "#lib/server/testing.js";

import {
  archiveSoundEngineer,
  createSoundEngineer,
  listSoundEngineers,
  updateSoundEngineer,
} from "./soundEngineer.service";

describe("sound engineers", () => {
  test("creates, lists by name and updates sound engineers", async ({ db }) => {
    const kim = buildSoundEngineerInput({ name: "Kim" });
    const id = await createSoundEngineer(db, kim);
    await createSoundEngineer(db, buildSoundEngineerInput({ name: "alex" }));
    expect((await listSoundEngineers(db)).map((engineer) => engineer.name)).toStrictEqual([
      "alex",
      "Kim",
    ]);
    const changed = buildSoundEngineerInput();
    await updateSoundEngineer(db, id, changed);
    expect((await listSoundEngineers(db)).find((engineer) => engineer.id === id)).toStrictEqual({
      id,
      ...changed,
    });
  });

  test("hides archived sound engineers from the list", async ({ db }) => {
    const id = await createSoundEngineer(db, buildSoundEngineerInput());
    await archiveSoundEngineer(db, id);
    expect(await listSoundEngineers(db)).toStrictEqual([]);
  });
});

describe("sound engineers with unknown ids", () => {
  test("reports whether the sound engineer exists", async ({ db }) => {
    const kim = buildSoundEngineerInput();
    const id = await createSoundEngineer(db, kim);
    const unknown = faker.string.uuid();

    const found = [
      await updateSoundEngineer(db, id, kim),
      await updateSoundEngineer(db, unknown, kim),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});
