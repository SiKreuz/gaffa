import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "ConsentCard",
  content: {
    title: insert(
      t({ de: "{{app}} möchte auf Gaffa zugreifen", en: "{{app}} wants to access Gaffa" }),
    ),
    unnamedApp: t({ de: "Eine unbenannte App", en: "An unnamed app" }),
    actsAs: insert(
      t({
        de: "Die App handelt als {{name}}: Sie kann sehen, ändern und löschen, was du sehen, ändern und löschen darfst.",
        en: "The app acts as {{name}}: it can see, change and delete what you may see, change and delete.",
      }),
    ),
    returnsTo: t({ de: "Zurück zu", en: "Returns to" }),
    disconnectHint: t({
      de: "Du kannst die Verbindung jederzeit unter „Verbundene Apps“ trennen.",
      en: "You can disconnect it at any time under “Connected apps”.",
    }),
    allow: t({ de: "Erlauben", en: "Allow" }),
    deny: t({ de: "Ablehnen", en: "Deny" }),
    continue: t({ de: "Weiter zur App", en: "Continue to the app" }),
  },
} satisfies Dictionary;
