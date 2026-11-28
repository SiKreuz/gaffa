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
    intro: t({
      de: "Neue Mitglieder lädst du in Pocket ID ein. Nach ihrer ersten Anmeldung erscheinen sie hier mit Leserechten. Eure Tontechnik bekommt die Rolle Crew: Sie sieht nur die Gigs, die sie mischt, und keine Finanzen.",
      en: "Invite new members in Pocket ID. After their first sign-in they appear here with read-only access. Give your sound engineer the Crew role: they only see the gigs they mix, and no money.",
    }),
    you: t({ de: "(du)", en: "(you)" }),
    lastLogin: insert(t({ de: "zuletzt angemeldet {{date}}", en: "last signed in {{date}}" })),
    roleLabel: t({ de: "Rolle", en: "Role" }),
    role: enumsContent.content.role,
    removed: t({ de: "entfernt", en: "removed" }),
    noAccount: t({ de: "ohne Konto", en: "no account" }),
    noAccountHint: t({
      de: "Tontechnik ohne Konto, angelegt im Technik-Bereich eines Gigs.",
      en: "Sound engineer without an account, added in a gig's Tech section.",
    }),
    restore: t({ de: "Wiederherstellen", en: "Restore" }),
    remove: commonContent.content.remove,
    removeConfirm: insert(
      t({
        de: "{{name}} aus Gaffa entfernen? Das Konto kann sich danach nicht mehr anmelden und verschwindet aus allen Gigs, bis du es wiederherstellst.",
        en: "Remove {{name}} from Gaffa? The account can no longer sign in and disappears from all gigs until you restore it.",
      }),
    ),
  },
} satisfies Dictionary;
