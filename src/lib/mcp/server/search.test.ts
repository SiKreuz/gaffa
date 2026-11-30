import { describe, expect, test } from "vitest";

import { matching } from "./search";

const venues = [
  { name: "Roxy", city: "Ulm" },
  { name: "Kantine", city: "Augsburg" },
];

describe("matching", () => {
  test.for([
    ["roxy", ["Roxy"]],
    ["ULM", ["Roxy"]],
    ["burg", ["Kantine"]],
    ["", ["Roxy", "Kantine"]],
    ["nowhere", []],
  ] as const)("finds %s in name or city", ([query, names]) => {
    const found = matching(venues, query, (venue) => [venue.name, venue.city]);

    expect(found.results.map(({ name }) => name)).toStrictEqual(names);
  });

  test("returns at most 50 items and says how many there are", () => {
    const many = Array.from({ length: 60 }, (_, index) => ({ name: `Venue ${index}` }));

    const found = matching(many, undefined, (venue) => [venue.name]);

    expect(found.results).toHaveLength(50);
    expect(found).toMatchObject({ total: 60, truncated: true });
  });
});
