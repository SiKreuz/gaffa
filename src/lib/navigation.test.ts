import { describe, expect, test } from "vitest";

import { isActive, moreGroups, navFooter, navGroups, tabs, underMore } from "./navigation";

const upcoming = {
  heading: null,
  items: ["gigs", "rehearsals", "calendar", "finances"],
} as const;
const organisation = { heading: "organisation", items: ["tasks", "booking"] } as const;
const library = {
  heading: "library",
  items: ["tours", "cars", "songs", "venues", "acts", "festivals", "contacts"],
} as const;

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
    { roles: ["crew"], groups: [{ heading: null, items: ["gigs", "calendar", "finances"] }] },
    { roles: ["viewer"], groups: [upcoming, library] },
    { roles: ["viewer", "booking"], groups: [upcoming, organisation, library] },
    {
      roles: ["viewer", "finance"],
      groups: [upcoming, { heading: "organisation", items: ["tasks"] }, library],
    },
    { roles: ["viewer", "logistics"], groups: [upcoming, library] },
    { roles: ["viewer", "admin"], groups: [upcoming, organisation, library] },
  ] as const)("groups the sidebar for $roles", ({ roles, groups }) => {
    const result = navGroups(roles);

    expect(result).toStrictEqual(groups);
  });

  test.for([
    { roles: ["crew"], footer: [] },
    { roles: ["viewer"], footer: ["connections", "settings"] },
    { roles: ["viewer", "booking"], footer: ["connections", "settings"] },
    { roles: ["viewer", "admin"], footer: ["connections", "settings", "users"] },
  ] as const)("puts $footer in the footer for $roles", ({ roles, footer }) => {
    const result = navFooter(roles);

    expect(result).toStrictEqual(footer);
  });

  test.for([
    { roles: ["crew"], keys: ["gigs", "calendar", "finances"] },
    { roles: ["viewer"], keys: ["gigs", "rehearsals", "calendar", "finances"] },
    { roles: ["viewer", "booking"], keys: ["gigs", "rehearsals", "tasks", "booking"] },
    { roles: ["viewer", "finance"], keys: ["gigs", "rehearsals", "tasks", "finances"] },
    { roles: ["viewer", "logistics"], keys: ["gigs", "rehearsals", "calendar", "finances"] },
    { roles: ["viewer", "admin"], keys: ["gigs", "rehearsals", "tasks", "booking"] },
  ] as const)("gives $roles the tabs $keys", ({ roles, keys }) => {
    const result = tabs(roles);

    expect(result).toStrictEqual(keys);
  });

  test.for([
    { roles: ["crew"], groups: [] },
    { roles: ["viewer"], groups: [library] },
    {
      roles: ["viewer", "booking"],
      groups: [{ heading: null, items: ["calendar", "finances"] }, library],
    },
  ] as const)("lists what has no tab on the more page for $roles", ({ roles, groups }) => {
    const result = moreGroups(roles);

    expect(result).toStrictEqual(groups);
  });

  test.for([
    { roles: ["crew"], paths: [] },
    {
      roles: ["viewer"],
      paths: [
        "/tours",
        "/cars",
        "/songs",
        "/venues",
        "/acts",
        "/festivals",
        "/contacts",
        "/connections",
        "/settings",
      ],
    },
    {
      roles: ["viewer", "admin"],
      paths: [
        "/calendar",
        "/finances",
        "/tours",
        "/cars",
        "/songs",
        "/venues",
        "/acts",
        "/festivals",
        "/contacts",
        "/connections",
        "/settings",
        "/users",
      ],
    },
  ] as const)("marks the more tab active for $roles under $paths", ({ roles, paths }) => {
    const result = underMore(roles);

    expect(result).toStrictEqual(paths);
  });
});
