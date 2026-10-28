import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import {
  archiveSoundEngineer,
  createSoundEngineer,
  listSoundEngineers,
  updateSoundEngineer,
} from "./soundEngineer.service";

const kim = { name: "Kim", phone: "0171 123456", email: "kim@example.com" };

describe("sound engineers", () => {
  test("creates, lists by name and updates sound engineers", async ({ db }) => {
    const id = await createSoundEngineer(db, kim);
    await createSoundEngineer(db, { name: "alex", phone: "", email: "" });
    expect((await listSoundEngineers(db)).map((engineer) => engineer.name)).toStrictEqual([
      "alex",
      "Kim",
    ]);
    await updateSoundEngineer(db, id, { ...kim, phone: "0172 999" });
    expect((await listSoundEngineers(db)).find((engineer) => engineer.id === id)).toStrictEqual({
      id,
      ...kim,
      phone: "0172 999",
    });
  });

  test("hides archived sound engineers from the list", async ({ db }) => {
    const id = await createSoundEngineer(db, kim);
    await archiveSoundEngineer(db, id);
    expect(await listSoundEngineers(db)).toStrictEqual([]);
  });
});

describe("sound engineers with unknown ids", () => {
  test("reports whether the sound engineer exists", async ({ db }) => {
    const id = await createSoundEngineer(db, kim);
    const unknown = faker.string.uuid();

    const found = [
      await updateSoundEngineer(db, id, kim),
      await updateSoundEngineer(db, unknown, kim),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});
