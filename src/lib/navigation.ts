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
  settings: ["/settings"],
  users: ["/users"],
};

export function isActive(pathname: string, match: readonly string[]): boolean {
  return match.some((prefix) =>
    prefix === "/" ? pathname === "/" : pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function navGroups(role: Role | undefined): NavGroup[] {
  const band = can(role, "band");
  const groups: NavGroup[] = [
    {
      heading: null,
      items: band
        ? ["gigs", "rehearsals", "calendar", "finances"]
        : ["gigs", "calendar", "finances"],
    },
    { heading: "organisation", items: can(role, "edit") ? ["tasks", "booking"] : [] },
    {
      heading: "library",
      items: band ? ["tours", "cars", "songs", "venues", "acts", "festivals", "contacts"] : [],
    },
  ];
  return groups.filter((group) => group.items.length > 0);
}

export function navFooter(role: Role | undefined): NavKey[] {
  const settings: NavKey[] = can(role, "band") ? ["settings"] : [];
  return can(role, "manageUsers") ? [...settings, "users"] : settings;
}

export function tabs(role: Role | undefined): TabKey[] {
  if (can(role, "edit")) {
    return ["gigs", "rehearsals", "tasks", "booking"];
  }
  return can(role, "band")
    ? ["gigs", "rehearsals", "calendar", "finances"]
    : ["gigs", "calendar", "finances"];
}

export function moreGroups(role: Role | undefined): NavGroup[] {
  const tabbed = new Set<NavKey>(tabs(role));
  return navGroups(role)
    .map((group) => ({ ...group, items: group.items.filter((key) => !tabbed.has(key)) }))
    .filter((group) => group.items.length > 0);
}

export function underMore(role: Role | undefined): string[] {
  const keys = [...moreGroups(role).flatMap((group) => group.items), ...navFooter(role)];
  return keys.flatMap((key) => navMatch[key]);
}
