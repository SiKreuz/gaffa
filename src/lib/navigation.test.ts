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
    { role: "crew", groups: [{ heading: null, items: ["gigs", "calendar", "finances"] }] },
    { role: "viewer", groups: [upcoming, library] },
    { role: "editor", groups: [upcoming, organisation, library] },
    { role: "admin", groups: [upcoming, organisation, library] },
  ] as const)("groups the sidebar for $role", ({ role, groups }) => {
    const result = navGroups(role);

    expect(result).toStrictEqual(groups);
  });

  test.for([
    { role: "crew", footer: [] },
    { role: "viewer", footer: ["settings"] },
    { role: "editor", footer: ["settings"] },
    { role: "admin", footer: ["settings", "users"] },
  ] as const)("puts $footer in the footer for $role", ({ role, footer }) => {
    const result = navFooter(role);

    expect(result).toStrictEqual(footer);
  });

  test.for([
    { role: "crew", keys: ["gigs", "calendar", "finances"] },
    { role: "viewer", keys: ["gigs", "rehearsals", "calendar", "finances"] },
    { role: "editor", keys: ["gigs", "rehearsals", "tasks", "booking"] },
    { role: "admin", keys: ["gigs", "rehearsals", "tasks", "booking"] },
  ] as const)("gives $role the tabs $keys", ({ role, keys }) => {
    const result = tabs(role);

    expect(result).toStrictEqual(keys);
  });

  test.for([
    { role: "crew", groups: [] },
    { role: "viewer", groups: [library] },
    { role: "editor", groups: [{ heading: null, items: ["calendar", "finances"] }, library] },
  ] as const)("lists what has no tab on the more page for $role", ({ role, groups }) => {
    const result = moreGroups(role);

    expect(result).toStrictEqual(groups);
  });

  test.for([
    { role: "crew", paths: [] },
    {
      role: "viewer",
      paths: [
        "/tours",
        "/cars",
        "/songs",
        "/venues",
        "/acts",
        "/festivals",
        "/contacts",
        "/settings",
      ],
    },
    {
      role: "admin",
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
        "/settings",
        "/users",
      ],
    },
  ] as const)("marks the more tab active for $role under $paths", ({ role, paths }) => {
    const result = underMore(role);

    expect(result).toStrictEqual(paths);
  });
});
