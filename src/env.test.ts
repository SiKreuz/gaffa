import { describe, expect, test } from "vitest";

import { variables } from "./env";

describe("environment variables", () => {
  test.for([
    { state: "unset", value: undefined, expected: "https://router.project-osrm.org" },
    { state: "empty", value: "", expected: "https://router.project-osrm.org" },
    { state: "set", value: "https://maps.example/osrm", expected: "https://maps.example/osrm" },
  ])("reads $expected when ROUTER_URL is $state", async ({ value, expected }) => {
    const result = await variables.ROUTER_URL.schema["~standard"].validate(value);

    expect(result).toMatchObject({ value: expected });
  });
});
