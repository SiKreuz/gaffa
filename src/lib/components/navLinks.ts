import { resolve } from "$app/paths";
import {
  BookUser,
  BuildingComplex,
  CalendarDays,
  Car,
  Drum,
  Handshake,
  ListChecks,
  MicVocal,
  PlugZap,
  EighthNotes,
  Guitar,
  Route,
  SlidersHorizontal,
  Tent,
  UserCog,
  Wallet,
} from "@lucide/svelte";

import type { NavKey } from "#lib/navigation.js";

export type NavLink = { href: string; icon: typeof CalendarDays };

export function navLinks(): Record<NavKey, NavLink> {
  return {
    gigs: { href: resolve("/"), icon: MicVocal },
    rehearsals: { href: resolve("/rehearsals"), icon: Drum },
    calendar: { href: resolve("/calendar"), icon: CalendarDays },
    finances: { href: resolve("/finances"), icon: Wallet },
    tasks: { href: resolve("/tasks"), icon: ListChecks },
    booking: { href: resolve("/booking"), icon: Handshake },
    tours: { href: resolve("/tours"), icon: Route },
    cars: { href: resolve("/cars"), icon: Car },
    songs: { href: resolve("/songs"), icon: EighthNotes },
    venues: { href: resolve("/venues"), icon: BuildingComplex },
    acts: { href: resolve("/acts"), icon: Guitar },
    festivals: { href: resolve("/festivals"), icon: Tent },
    contacts: { href: resolve("/contacts"), icon: BookUser },
    connections: { href: resolve("/connections"), icon: PlugZap },
    settings: { href: resolve("/settings"), icon: SlidersHorizontal },
    users: { href: resolve("/users"), icon: UserCog },
  };
}
