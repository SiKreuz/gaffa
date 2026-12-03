import { describe, expect, test } from "vitest";

import { can } from "./permissions";

describe("can", () => {
  test.for([
    [["viewer", "admin"], "edit", true],
    [["viewer", "admin"], "manageUsers", true],
    [["viewer", "admin"], "answerForOthers", true],
    [["viewer", "admin"], "band", true],
    [["viewer", "booking"], "edit", true],
    [["viewer", "booking"], "manageUsers", false],
    [["viewer", "booking"], "answerForOthers", true],
    [["viewer", "logistics"], "edit", false],
    [["viewer", "finance"], "edit", false],
    [["viewer", "logistics", "booking"], "edit", true],
    [["viewer"], "edit", false],
    [["viewer"], "logistics", false],
    [["viewer"], "finance", false],
    [["viewer", "finance"], "finance", true],
    [["viewer", "booking"], "finance", false],
    [["viewer", "admin"], "finance", true],
    [["crew"], "finance", false],
    [["viewer", "logistics"], "logistics", true],
    [["viewer", "booking"], "logistics", true],
    [["viewer", "finance"], "logistics", false],
    [["viewer", "admin"], "logistics", true],
    [["crew"], "logistics", false],
    [["viewer"], "manageUsers", false],
    [["viewer"], "answerForOthers", false],
    [["viewer", "logistics"], "answerForOthers", false],
    [["viewer", "finance"], "answerForOthers", false],
    [["viewer"], "band", true],
    [["crew"], "edit", false],
    [["crew"], "manageUsers", false],
    [["crew"], "answerForOthers", false],
    [["crew"], "band", false],
    [[], "band", false],
    [undefined, "edit", false],
  ] as const)("%o may %s: %s", ([roles, action, expected]) => {
    expect(can(roles, action)).toBe(expected);
  });
});
