import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import bookingContent from "../booking.content";

export default {
  key: "CloseRequestDialog",
  content: {
    title: t({ de: "Anfrage abschließen", en: "Close the request" }),
    outcomeLegend: t({ de: "Wie endet die Anfrage?", en: "How did the request end?" }),
    outcome: bookingContent.content.requestOutcome,
    outcomeHint: {
      venueDeclined: {
        venue: t({
          de: "Die Venue hat den Termin abgelehnt.",
          en: "The venue turned the date down.",
        }),
        act: t({
          de: "Die Band hat den Termin abgelehnt.",
          en: "The band turned the date down.",
        }),
        festival: t({
          de: "Das Festival hat abgesagt.",
          en: "The festival turned us down.",
        }),
      },
      noAnswer: t({
        de: "Trotz Nachfassen kam nichts zurück.",
        en: "Nothing came back, despite following up.",
      }),
      withdrawn: {
        venue: t({
          de: "Wir ziehen die Anfrage zurück. Gaffa erinnert daran, der Venue abzusagen.",
          en: "We withdraw the request. Gaffa reminds you to tell the venue.",
        }),
        act: t({
          de: "Wir ziehen die Anfrage zurück. Gaffa erinnert daran, der Band abzusagen.",
          en: "We withdraw the request. Gaffa reminds you to tell the band.",
        }),
        festival: t({
          de: "Wir ziehen die Anfrage zurück. Gaffa erinnert daran, dem Festival abzusagen.",
          en: "We withdraw the request. Gaffa reminds you to tell the festival.",
        }),
      },
    },
    note: t({ de: "Notiz (optional)", en: "Note (optional)" }),
    back: commonContent.content.cancel,
    submit: t({ de: "Anfrage abschließen", en: "Close request" }),
  },
} satisfies Dictionary;
