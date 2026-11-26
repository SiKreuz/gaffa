import { describe, expect, test } from "vitest";

import { matchOptions, offersCreate } from "./combobox";

const options = [
  { value: "a", label: "Kulturfabrik", detail: "Moers" },
  { value: "b", label: "Café Grün", detail: "Köln" },
  { value: "c", label: "Lido", detail: "Berlin" },
];

describe("matchOptions", () => {
  test("returns every option for an empty query", () => {
    const matches = matchOptions(options, "  ");

    expect(matches).toStrictEqual(options);
  });

  test.for([
    ["KULTUR", ["a"]],
    ["cafe grun", ["b"]],
    ["koln", ["b"]],
    ["i", ["a", "c"]],
    ["xyz", []],
  ] as const)("matches %s without case and accents, in label or detail", ([query, expected]) => {
    const matches = matchOptions(options, query).map((option) => option.value);

    expect(matches).toStrictEqual(expected);
  });
});

describe("offersCreate", () => {
  test.for([
    ["", false],
    ["   ", false],
    ["Kultur", true],
    ["kulturfabrik", false],
    [" Cafe Grün ", false],
    ["Moers", true],
  ] as const)("offers to create %o: %s", ([query, expected]) => {
    const offered = offersCreate(options, query);

    expect(offered).toBe(expected);
  });
});
