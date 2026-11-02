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
      de: "Neue Mitglieder lädst du in Pocket ID ein. Nach ihrer ersten Anmeldung erscheinen sie hier mit Leserechten.",
      en: "Invite new members in Pocket ID. After their first sign-in they appear here with read-only access.",
    }),
    you: t({ de: "(du)", en: "(you)" }),
    lastLogin: insert(t({ de: "zuletzt angemeldet {{date}}", en: "last signed in {{date}}" })),
    roleLabel: t({ de: "Rolle", en: "Role" }),
    role: enumsContent.content.role,
    block: t({ de: "Sperren", en: "Block" }),
    activate: t({ de: "Aktivieren", en: "Activate" }),
    remove: commonContent.content.remove,
    removeConfirm: insert(
      t({
        de: "{{name}} aus GigOrga entfernen? Solange das Konto in Pocket ID freigeschaltet ist, kann es sich wieder anmelden. Zum Aussperren „Sperren“ nutzen.",
        en: "Remove {{name}} from GigOrga? As long as the account has access in Pocket ID, it can sign in again. Use “Block” to lock it out.",
      }),
    ),
  },
} satisfies Dictionary;
