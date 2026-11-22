import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";

export default {
  key: "CloseRequestDialog",
  content: {
    title: t({ de: "Anfrage abschließen", en: "Close the request" }),
    outcomeLegend: t({ de: "Wie endet die Anfrage?", en: "How did the request end?" }),
    outcome: enumsContent.content.requestOutcome,
    outcomeHint: {
      venueDeclined: t({
        de: "Die Venue hat den Termin abgelehnt.",
        en: "The venue turned the date down.",
      }),
      noAnswer: t({
        de: "Trotz Nachfassen kam nichts zurück.",
        en: "Nothing came back, despite following up.",
      }),
      withdrawn: t({
        de: "Wir ziehen die Anfrage zurück. Gaffa erinnert daran, der Venue abzusagen.",
        en: "We withdraw the request. Gaffa reminds you to tell the venue.",
      }),
    },
    note: t({ de: "Notiz (optional)", en: "Note (optional)" }),
    back: commonContent.content.cancel,
    submit: t({ de: "Anfrage abschließen", en: "Close request" }),
  },
} satisfies Dictionary;
