import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "navigation",
  content: {
    mainNavigation: t({ de: "Hauptnavigation", en: "Main navigation" }),
    gigs: t({ de: "Gigs", en: "Gigs" }),
    booking: t({ de: "Booking", en: "Booking" }),
    calendar: t({ de: "Kalender", en: "Calendar" }),
    finances: t({ de: "Finanzen", en: "Finances" }),
    tasks: t({ de: "Aufgaben", en: "Tasks" }),
    rehearsals: t({ de: "Proben", en: "Rehearsals" }),
    tours: t({ de: "Touren", en: "Tours" }),
    cars: t({ de: "Autos", en: "Cars" }),
    songs: t({ de: "Songs", en: "Songs" }),
    venues: t({ de: "Venues", en: "Venues" }),
    acts: t({ de: "Bands", en: "Bands" }),
    festivals: t({ de: "Festivals", en: "Festivals" }),
    contacts: t({ de: "Kontakte", en: "Contacts" }),
    organisation: t({ de: "Organisation", en: "Organization" }),
    library: t({ de: "Sammlung", en: "Library" }),
    connections: t({ de: "Claude & Apps", en: "Claude & apps" }),
    settings: t({ de: "Einstellungen", en: "Settings" }),
    users: t({ de: "Benutzer", en: "Users" }),
    more: t({ de: "Mehr", en: "More" }),
    signOut: t({ de: "Abmelden", en: "Sign out" }),
    overdue: t({ de: "überfällig", en: "overdue" }),
    due: t({ de: "fällig", en: "due" }),
    unanswered: t({ de: "unbeantwortet", en: "unanswered" }),
  },
} satisfies Dictionary;
