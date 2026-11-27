import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "RequestsCard",
  content: {
    title: t({ de: "Angebote", en: "Offers" }),
    description: t({
      de: "Was passiert, wenn ein Gig als Angebot angelegt wird.",
      en: "What happens when a gig is created as an offer.",
    }),
    answerDays: t({ de: "Antwortfrist (Tage)", en: "Answer window (days)" }),
    answerDaysHint: t({
      de: "Neue Angebote bekommen „Band antwortet bis“ = heute + so viele Tage, höchstens bis zum Gig-Tag. Leer: kein Datum.",
      en: "New offers get “band answers by” = today + this many days, at most the gig day. Empty: no date.",
    }),
    requestPingLabel: t({
      de: "Neue Angebote in Discord posten",
      en: "Post new offers to Discord",
    }),
    requestPingHint: t({
      de: "Sobald ein Gig als Angebot angelegt oder wieder geöffnet wird, fragt Gaffa im Kanal, wer kann. Einmal pro Gig.",
      en: "As soon as a gig is created as an offer or reopened, Gaffa asks the channel who can make it. Once per gig.",
    }),
    answerReminderLabel: t({ de: "An offene Antworten erinnern", en: "Remind about open answers" }),
    answerReminderHint: t({
      de: "Nennt im Kanal, wer bei einem Angebot noch nicht geantwortet hat.",
      en: "Names in the channel who hasn't answered an offer yet.",
    }),
    answerReminderDaysLabel: t({
      de: "Tage vor „Band antwortet bis“",
      en: "Days before “band answers by”",
    }),
    answerReminderDaysHint: insert(
      t({
        de: "Die Erinnerung geht so viele Tage vor „Band antwortet bis“ um {{time}} raus (1 bis 14).",
        en: "The reminder goes out this many days before “band answers by”, at {{time}} (1 to 14).",
      }),
    ),
    connectHint: t({
      de: "Verbinde Discord, um Angebote im Kanal zu posten und an offene Antworten zu erinnern.",
      en: "Connect Discord to post offers to the channel and remind about open answers.",
    }),
    askAdmin: t({
      de: "Sobald ein Admin Discord verbindet, kann Gaffa Angebote im Kanal posten und an offene Antworten erinnern.",
      en: "Once an admin connects Discord, Gaffa can post offers to the channel and remind about open answers.",
    }),
  },
} satisfies Dictionary;
