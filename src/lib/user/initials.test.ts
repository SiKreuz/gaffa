import { describe, expect, test } from "vitest";

import { firstName, initials } from "./initials";

describe("initials", () => {
  test.for([
    { name: "Lena Vogt", expected: "LV" },
    { name: "jana berg", expected: "JB" },
    { name: "Anna Maria Lux", expected: "AL" },
    { name: "  Lea   Marx ", expected: "LM" },
    { name: "Cher", expected: "C" },
    { name: "Émile Zola", expected: "ÉZ" },
    { name: "😀 Max", expected: "M" },
    { name: "Max 😀", expected: "M" },
    { name: "Anna (Bass)", expected: "AB" },
  ])("abbreviates $name to $expected", ({ name, expected }) => {
    const result = initials(name);

    expect(result).toBe(expected);
  });

  test("falls back to the first letter of the email when the name is blank", () => {
    const result = initials(" ", "kim@example.org");

    expect(result).toBe("K");
  });
});

describe("firstName", () => {
  test.for([
    { name: "Lena Vogt", expected: "Lena" },
    { name: "  Cher ", expected: "Cher" },
  ])("takes $expected from $name", ({ name, expected }) => {
    const result = firstName(name);

    expect(result).toBe(expected);
  });
});
