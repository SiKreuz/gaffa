import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import userContent from "../user.content";

export default {
  key: "MergeIntoAccount",
  content: {
    account: t({ de: "Konto, das dazugehört", en: "Account it belongs to" }),
    choose: t({ de: "Konto wählen …", en: "Choose an account …" }),
    noAccounts: t({ de: "Noch kein Konto zum Zusammenführen", en: "No account to merge into yet" }),
    merge: t({ de: "Zusammenführen", en: "Merge" }),
    confirm: insert(
      t({
        de: "{{engineer}} mit dem Konto {{account}} zusammenführen? Gigs, Autoplatz und Schlafplatz wandern zum Konto, der Eintrag ohne Konto verschwindet.",
        en: "Merge {{engineer}} into the account {{account}}? Gigs, car seat and sleeping spot move to the account, and the entry without an account disappears.",
      }),
    ),
    becomesCrew: insert(
      t({
        de: "{{account}} bekommt dabei die Rolle Crew.",
        en: "{{account}} gets the Crew role.",
      }),
    ),
    crewLoses: userContent.content.crewLoses,
  },
} satisfies Dictionary;
