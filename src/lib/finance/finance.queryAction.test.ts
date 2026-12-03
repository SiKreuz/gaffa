import { describe, expect, test } from "vitest";

import { queryAction } from "./finance";

describe("queryAction", () => {
  test.for([
    ["updateEntry", "", "?/updateEntry"],
    ["addEntry", "?view=mine", "?view=mine&/addEntry"],
    [
      "addEntry",
      "?view=todo&person=0190a8e1-7c4e-7cc2-9a3e-1f2b3c4d5e6f&kind=entries&done=1",
      "?view=todo&person=0190a8e1-7c4e-7cc2-9a3e-1f2b3c4d5e6f&kind=entries&done=1&/addEntry",
    ],
    ["deleteEntry", "?view=settlements&year=2025", "?view=settlements&year=2025&/deleteEntry"],
    ["updateEntry", "?view=mine&/addEntry", "?view=mine&/updateEntry"],
  ] as const)("posts %s from %o to %s", ([name, search, action]) => {
    expect(queryAction(name, search)).toBe(action);
  });
});
