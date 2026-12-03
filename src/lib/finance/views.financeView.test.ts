import { describe, expect, test } from "vitest";

import { financeView } from "./views";

const rolesOf = {
  crew: ["crew"],
  viewer: ["viewer"],
  finance: ["viewer", "finance"],
} as const;

describe("financeView", () => {
  test.for([
    ["crew", "settlements", "mine"],
    ["crew", "todo", "mine"],
    ["crew", "shares", "shares"],
    ["crew", "mine", "mine"],
    ["crew", null, "mine"],
    ["viewer", "todo", "mine"],
    ["viewer", "settlements", "settlements"],
    ["viewer", null, "mine"],
    ["finance", null, "todo"],
    ["finance", "nonsense", "todo"],
    ["finance", "todo", "todo"],
    ["finance", "mine", "mine"],
    ["finance", "shares", "shares"],
    ["finance", "settlements", "settlements"],
  ] as const)("shows %s asking for %s the view %s", ([role, asked, shown]) => {
    expect(financeView(asked, rolesOf[role])).toBe(shown);
  });
});
