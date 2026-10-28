import { describe, expect, test } from "vitest";

import { findByName } from "./venue";

const venues = [
  { id: "1", name: "Backstage" },
  { id: "2", name: "Café Kult" },
];

describe("findByName", () => {
  test.for([
    { name: "Backstage", id: "1" },
    { name: "backstage", id: "1" },
    { name: "  BACKSTAGE ", id: "1" },
    { name: "cafe kult", id: "2" },
    { name: "Ampere", id: undefined },
    { name: "", id: undefined },
  ])("finds $name as venue $id", ({ name, id }) => {
    const found = findByName(venues, name);

    expect(found?.id).toBe(id);
  });
});
