import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";
import navigationContent from "#lib/navigation.content.js";

export default {
  key: "UsersPage",
  content: {
    title: navigationContent.content.users,
    invite: t({ de: "In Pocket ID einladen", en: "Invite in Pocket ID" }),
    howRoles: t({ de: "Wie Rollen funktionieren", en: "How roles work" }),
    intro: t({
      de: "Neue Mitglieder lädst du in Pocket ID ein. Nach ihrer ersten Anmeldung erscheinen sie hier als Mitglied: Sie lesen alles und kümmern sich um ihre eigenen Zusagen, Plätze und Belege. Logistik, Booking, Finanzen und Admin lassen sich beliebig kombinieren. Eure Tontechnik bekommt die Rolle Crew: Sie sieht die Gigs, die sie mischt, samt deren Finanzen, aber ohne Anteile und Belege der anderen, und sagt bei offenen Gigs, ob sie kann. Tontechnik ohne Konto legt ihr direkt im Technik-Bereich eines Gigs an; meldet sie sich später an, führst du beides hier zusammen.",
      en: "Invite new members in Pocket ID. After their first sign-in they appear here as members: they read everything and look after their own answers, seats and receipts. Logistics, booking, finance and admin can be combined freely. Give your sound engineer the Crew role: they see the gigs they mix, with their money but not other people's shares or receipts, and say whether they can do open gigs. Add a sound engineer without an account right in a gig's Tech section; if they sign in later, merge both here.",
    }),
    you: t({ de: "(du)", en: "(you)" }),
    lastLogin: insert(t({ de: "zuletzt angemeldet {{date}}", en: "last signed in {{date}}" })),
    role: enumsContent.content.role,
    removed: t({ de: "entfernt", en: "removed" }),
    noAccount: t({ de: "ohne Konto", en: "no account" }),
    noAccountHint: t({
      de: "Meldet sich die Person an, wähle hier ihr Konto.",
      en: "Once they sign in, pick their account here.",
    }),
    restore: t({ de: "Wiederherstellen", en: "Restore" }),
    remove: commonContent.content.remove,
    removeConfirm: insert(
      t({
        de: "{{name}} aus Gaffa entfernen? Das Konto kann sich nicht mehr anmelden, bis du es wiederherstellst. Zu- und Absagen, Plätze und Tontechnik für Gigs ab heute werden gelöscht und kommen dabei nicht zurück. Gespielte Gigs zählen weiter für die Abrechnung.",
        en: "Remove {{name}} from Gaffa? The account can't sign in until you restore it. Answers, places and sound engineer jobs on gigs from today on are deleted and don't come back with it. Played gigs still count in the settlement.",
      }),
    ),
    removeWithoutAccountConfirm: insert(
      t({
        de: "{{name}} endgültig entfernen? Gigs ab heute, die {{name}} mischt, haben danach keine Tontechnik mehr, und Auto- und Schlafplatz werden frei. Gespielte Gigs zählen weiter für die Abrechnung.",
        en: "Remove {{name}} for good? Gigs from today on that {{name}} mixes no longer have a sound engineer, and the car seat and sleeping spot become free. Played gigs still count in the settlement.",
      }),
    ),
  },
} satisfies Dictionary;
