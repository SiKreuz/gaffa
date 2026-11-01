import { describe, expect, test } from "vitest";

import { initials, isActive } from "./navigation";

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

  test.for([
    { name: "Lena Vogt", email: "x@example.org", expected: "LV" },
    { name: "Cher", email: "x@example.org", expected: "C" },
    { name: "Anna Maria Lux", email: "x@example.org", expected: "AL" },
    { name: " ", email: "kim@example.org", expected: "K" },
  ])("abbreviates $name <$email> to $expected", ({ name, email, expected }) => {
    const result = initials(name, email);

    expect(result).toBe(expected);
  });
});
