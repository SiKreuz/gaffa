import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "RequestsCard",
  content: {
    title: t({ de: "Anfragen", en: "Requests" }),
    description: t({
      de: "Was passiert, wenn ein Gig als Anfrage angelegt wird.",
      en: "What happens when a gig is created as a request.",
    }),
    answerDays: t({ de: "Antwortfrist (Tage)", en: "Answer window (days)" }),
    answerDaysHint: t({
      de: "Neue Anfragen bekommen „Band antwortet bis“ = heute + so viele Tage, höchstens bis zum Gig-Tag. Leer: kein Datum.",
      en: "New requests get “band answers by” = today + this many days, at most the gig day. Empty: no date.",
    }),
    requestPingLabel: t({
      de: "Neue Anfragen in Discord posten",
      en: "Post new requests to Discord",
    }),
    requestPingHint: t({
      de: "Sobald ein Gig als Anfrage angelegt oder wieder geöffnet wird, fragt GigOrga im Kanal, wer kann. Einmal pro Gig.",
      en: "As soon as a gig is created as a request or reopened, GigOrga asks the channel who can make it. Once per gig.",
    }),
    answerReminderLabel: t({ de: "An offene Antworten erinnern", en: "Remind about open answers" }),
    answerReminderHint: t({
      de: "Nennt im Kanal, wer bei einer Anfrage noch nicht geantwortet hat.",
      en: "Names in the channel who hasn't answered a request yet.",
    }),
    answerReminderDaysLabel: t({
      de: "Tage vor „Band antwortet bis“",
      en: "Days before “band answers by”",
    }),
    answerReminderDaysHint: t({
      de: "Die Erinnerung geht so viele Tage vor „Band antwortet bis“ um 10:00 raus (1 bis 14).",
      en: "The reminder goes out this many days before “band answers by”, at 10:00 (1 to 14).",
    }),
    connectHint: t({
      de: "Verbinde Discord, um Anfragen im Kanal zu posten und an offene Antworten zu erinnern.",
      en: "Connect Discord to post requests to the channel and remind about open answers.",
    }),
    askAdmin: t({
      de: "Sobald ein Admin Discord verbindet, kann GigOrga Anfragen im Kanal posten und an offene Antworten erinnern.",
      en: "Once an admin connects Discord, GigOrga can post requests to the channel and remind about open answers.",
    }),
  },
} satisfies Dictionary;
