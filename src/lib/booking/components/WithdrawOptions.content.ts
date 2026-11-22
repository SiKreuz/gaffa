import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

export default {
  key: "WithdrawOptions",
  content: {
    legend: insert(
      t({
        de: "Andere Optionen am {{date}} zurückziehen",
        en: "Withdraw the other options on {{date}}",
      }),
    ),
    status: enumsContent.content.gigStatus,
    note: t({
      de: "Sie werden als „zurückgezogen“ geschlossen und erzeugen je die Aufgabe, dort abzusagen.",
      en: "They close as “withdrawn” and each add a task to tell whoever was asked.",
    }),
  },
} satisfies Dictionary;
