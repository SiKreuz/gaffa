import { describe, expect, test } from "vitest";

import { byName, byPosition, compareText } from "./sort";

describe("sort", () => {
  test("sorts names in German order, ignoring case and accents", () => {
    const names = ["Zebra", "ärger", "Apfel", "bar"].map((name) => ({ name }));

    const sorted = names.toSorted(byName).map(({ name }) => name);

    expect(sorted).toStrictEqual(["Apfel", "ärger", "bar", "Zebra"]);
  });

  test("treats case variants as equal", () => {
    expect(compareText("Club", "club")).toBe(0);
  });

  test("sorts by position", () => {
    const rows = [{ position: 2 }, { position: 0 }, { position: 1 }];

    const sorted = rows.toSorted(byPosition).map(({ position }) => position);

    expect(sorted).toStrictEqual([0, 1, 2]);
  });
});
