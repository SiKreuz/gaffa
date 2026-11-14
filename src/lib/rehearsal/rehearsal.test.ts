import { describe, expect, test } from "vitest";

import { buildRehearsal } from "#lib/testing/rehearsalFixtures.js";

import { splitByDate } from "./rehearsal";

describe("splitByDate", () => {
  const today = "2026-11-14";

  test("puts today and later into upcoming, earliest first", () => {
    const later = buildRehearsal({ date: "2026-11-24" });
    const onToday = buildRehearsal({ date: today });
    const sooner = buildRehearsal({ date: "2026-11-17" });

    const { upcoming } = splitByDate([later, onToday, sooner], today);

    expect(upcoming).toStrictEqual([onToday, sooner, later]);
  });

  test("puts earlier dates into past, latest first", () => {
    const older = buildRehearsal({ date: "2026-10-01" });
    const yesterday = buildRehearsal({ date: "2026-11-13" });

    const { past } = splitByDate([older, yesterday], today);

    expect(past).toStrictEqual([yesterday, older]);
  });

  test("orders rehearsals on the same day by start time", () => {
    const evening = buildRehearsal({ date: today, start: "19:00" });
    const morning = buildRehearsal({ date: today, start: "10:00" });

    const { upcoming } = splitByDate([evening, morning], today);

    expect(upcoming).toStrictEqual([morning, evening]);
  });
});
