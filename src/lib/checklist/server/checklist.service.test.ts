import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import { listChecklistTemplate, updateChecklistTemplate } from "./checklist.service";

describe("checklist template", () => {
  test("starts with the default template, ordered by due date", async ({ db }) => {
    const template = await listChecklistTemplate(db);

    expect(
      template.map(({ label, dueOffsetDays, check }) => [label, dueOffsetDays, check]),
    ).toStrictEqual([
      ["Konditionen klären", -84, "deal"],
      ["Tontechnik festlegen", -28, "soundEngineer"],
      ["Zeitplan festlegen", -28, "times"],
      ["Übernachtung klären", -28, "accommodation"],
      ["Anfahrt planen", -28, "travel"],
      ["Haustechnik-Kontakt holen", -14, "houseContact"],
      ["Setlist festlegen", -7, "setlist"],
      ["Rechnung stellen", 1, "invoice"],
      ["Saalmiete bezahlen", 7, "rentPaid"],
      ["GEMA melden", 7, "gema"],
      ["Zahlungseingang prüfen", 30, "paid"],
    ]);
  });

  test("replaces the template wholesale", async ({ db }) => {
    const later = { label: faker.lorem.words(), dueOffsetDays: 2, check: "gema" as const };
    const earlier = { label: faker.lorem.words(), dueOffsetDays: -10, check: null };
    const undated = { label: faker.lorem.words(), dueOffsetDays: null, check: null };

    await updateChecklistTemplate(db, { items: [later, earlier, undated] });
    const template = await listChecklistTemplate(db);

    expect(template.map(({ id: _id, ...item }) => item)).toStrictEqual([earlier, later, undated]);
  });
});
