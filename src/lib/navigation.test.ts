import { describe, expect, test } from "vitest";

import { isActive } from "./navigation";

describe("navigation", () => {
  test.for([
    { pathname: "/", match: ["/", "/gigs"], active: true },
    { pathname: "/gigs/42", match: ["/", "/gigs"], active: true },
    { pathname: "/tours", match: ["/", "/gigs"], active: false },
    { pathname: "/settings/checklist", match: ["/more", "/settings"], active: true },
    { pathname: "/more", match: ["/more", "/settings"], active: true },
    { pathname: "/songsheet", match: ["/songs"], active: false },
  ])("marks $pathname active for $match: $active", ({ pathname, match, active }) => {
    const result = isActive(pathname, match);

    expect(result).toBe(active);
  });
});
