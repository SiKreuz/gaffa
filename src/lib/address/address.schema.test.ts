import { describe, expect, test } from "vitest";
import { z } from "zod";

import { latitude, longitude, picked } from "./address.schema";

const point = z.object({ lat: latitude, lon: longitude });

describe("coordinates", () => {
  test.for([
    [{}, { lat: null, lon: null }],
    [
      { lat: "48.3984", lon: "-9.9916" },
      { lat: 48.3984, lon: -9.9916 },
    ],
  ] as const)("parses %o", ([posted, expected]) => {
    expect(point.parse(posted)).toStrictEqual(expected);
  });

  test.for([{ lat: "91" }, { lon: "-181" }, { lat: "north" }])("rejects %o", (posted) => {
    expect(point.safeParse(posted).success).toBe(false);
  });
});

describe("picked", () => {
  test.for([
    [{ line: "", lat: null, lon: null }, true],
    [{ line: "Hauptstr. 1, 89073 Ulm", lat: 48.4, lon: 9.99 }, true],
    [{ line: "Hauptstr. 1, 89073 Ulm", lat: null, lon: null }, false],
    [{ line: "Hauptstr. 1, 89073 Ulm", lat: 48.4, lon: null }, false],
  ] as const)("accepts %o: %s", ([address, expected]) => {
    expect(picked(address)).toBe(expected);
  });
});
