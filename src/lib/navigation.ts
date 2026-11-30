import type { Role } from "#lib/enums.js";
import { can } from "#lib/user/permissions.js";

export type NavKey =
  | "gigs"
  | "rehearsals"
  | "calendar"
  | "finances"
  | "tasks"
  | "booking"
  | "tours"
  | "cars"
  | "songs"
  | "venues"
  | "acts"
  | "festivals"
  | "contacts"
  | "connections"
  | "settings"
  | "users";

export type TabKey = "gigs" | "rehearsals" | "calendar" | "finances" | "tasks" | "booking";

export type NavGroup = { heading: "organisation" | "library" | null; items: NavKey[] };

export const navMatch: Record<NavKey, readonly string[]> = {
  gigs: ["/", "/gigs"],
  rehearsals: ["/rehearsals"],
  calendar: ["/calendar"],
  finances: ["/finances"],
  tasks: ["/tasks"],
  booking: ["/booking"],
  tours: ["/tours"],
  cars: ["/cars"],
  songs: ["/songs"],
  venues: ["/venues"],
  acts: ["/acts"],
  festivals: ["/festivals"],
  contacts: ["/contacts"],
  connections: ["/connections"],
  settings: ["/settings"],
  users: ["/users"],
};

export function isActive(pathname: string, match: readonly string[]): boolean {
  return match.some((prefix) =>
    prefix === "/" ? pathname === "/" : pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function organisation(roles: readonly Role[] | undefined): NavKey[] {
  if (can(roles, "edit")) {
    return ["tasks", "booking"];
  }
  return can(roles, "finance") ? ["tasks"] : [];
}

export function navGroups(roles: readonly Role[] | undefined): NavGroup[] {
  const band = can(roles, "band");
  const groups: NavGroup[] = [
    {
      heading: null,
      items: band
        ? ["gigs", "rehearsals", "calendar", "finances"]
        : ["gigs", "calendar", "finances"],
    },
    { heading: "organisation", items: organisation(roles) },
    {
      heading: "library",
      items: band ? ["tours", "cars", "songs", "venues", "acts", "festivals", "contacts"] : [],
    },
  ];
  return groups.filter((group) => group.items.length > 0);
}

export function navFooter(roles: readonly Role[] | undefined): NavKey[] {
  const settings: NavKey[] = can(roles, "band") ? ["connections", "settings"] : [];
  return can(roles, "manageUsers") ? [...settings, "users"] : settings;
}

export function tabs(roles: readonly Role[] | undefined): TabKey[] {
  if (can(roles, "edit")) {
    return ["gigs", "rehearsals", "tasks", "booking"];
  }
  if (can(roles, "finance")) {
    return ["gigs", "rehearsals", "tasks", "finances"];
  }
  return can(roles, "band")
    ? ["gigs", "rehearsals", "calendar", "finances"]
    : ["gigs", "calendar", "finances"];
}

export function moreGroups(roles: readonly Role[] | undefined): NavGroup[] {
  const tabbed = new Set<NavKey>(tabs(roles));
  return navGroups(roles)
    .map((group) => ({ ...group, items: group.items.filter((key) => !tabbed.has(key)) }))
    .filter((group) => group.items.length > 0);
}

export function underMore(roles: readonly Role[] | undefined): string[] {
  const keys = [...moreGroups(roles).flatMap((group) => group.items), ...navFooter(roles)];
  return keys.flatMap((key) => navMatch[key]);
}
