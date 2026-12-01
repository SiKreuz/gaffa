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
      de: "Neue Mitglieder lädst du in Pocket ID ein. Nach ihrer ersten Anmeldung erscheinen sie hier als Mitglied: Sie lesen alles und kümmern sich um ihre eigenen Zusagen, Plätze und Belege. Logistik, Booking, Finanzen und Admin lassen sich beliebig kombinieren. Eure Tontechnik bekommt die Rolle Crew: Sie sieht nur die Gigs, die sie mischt, und keine Finanzen. Tontechnik ohne Konto legt ihr direkt im Technik-Bereich eines Gigs an; meldet sie sich später an, führst du beides hier zusammen.",
      en: "Invite new members in Pocket ID. After their first sign-in they appear here as members: they read everything and look after their own answers, seats and receipts. Logistics, booking, finance and admin can be combined freely. Give your sound engineer the Crew role: they only see the gigs they mix, and no money. Add a sound engineer without an account right in a gig's Tech section; if they sign in later, merge both here.",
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
        de: "{{name}} aus Gaffa entfernen? Das Konto kann sich danach nicht mehr anmelden und verschwindet aus allen Gigs, bis du es wiederherstellst.",
        en: "Remove {{name}} from Gaffa? The account can no longer sign in and disappears from all gigs until you restore it.",
      }),
    ),
    removeWithoutAccountConfirm: insert(
      t({
        de: "{{name}} endgültig entfernen? Die Gigs, die {{name}} mischt, haben danach keine Tontechnik mehr, und Auto- und Schlafplatz werden frei.",
        en: "Remove {{name}} for good? The gigs {{name}} mixes no longer have a sound engineer, and their car seat and sleeping spot become free.",
      }),
    ),
  },
} satisfies Dictionary;
