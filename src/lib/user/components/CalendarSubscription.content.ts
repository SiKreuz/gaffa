import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "CalendarSubscription",
  content: {
    intro: t({
      de: "Deine Gigs und Proben automatisch in deinem Kalender – mit Ort, Adresse und Zeitplan. Enthält Gigs und Proben, für die du zugesagt hast. Änderungen kommen beim nächsten Abgleich an.",
      en: "Your gigs and rehearsals in your calendar automatically – with place, address and schedule. Includes gigs and rehearsals you said yes to. Changes arrive with the next sync.",
    }),
    introCrew: t({
      de: "Deine Gigs automatisch in deinem Kalender – mit Ort, Adresse und Zeitplan. Enthält die Gigs, die du mischst. Offene Gigs stehen nur hier in der App. Änderungen kommen beim nächsten Abgleich an.",
      en: "Your gigs in your calendar automatically – with place, address and schedule. Includes the gigs you mix. Open gigs show only here in the app. Changes arrive with the next sync.",
    }),
    noLinkTitle: t({ de: "Noch kein Abo-Link", en: "No subscription link yet" }),
    noLinkText: t({
      de: "Erstelle deinen persönlichen Link und füge ihn in Google oder Apple Kalender ein.",
      en: "Create your personal link and add it to Google or Apple Calendar.",
    }),
    createLink: t({ de: "Abo-Link erstellen", en: "Create subscription link" }),
    yourLink: t({ de: "Dein persönlicher Abo-Link", en: "Your personal subscription link" }),
    keepSecret: t({
      de: "Wer diesen Link hat, sieht alle Gigs. Gib ihn nicht weiter.",
      en: "Anyone with this link can see all gigs. Don't share it.",
    }),
    keepSecretCrew: t({
      de: "Wer diesen Link hat, sieht alle Gigs, die du mischst. Gib ihn nicht weiter.",
      en: "Anyone with this link can see all gigs you mix. Don't share it.",
    }),
    copy: t({ de: "Kopieren", en: "Copy" }),
    copied: t({ de: "Link kopiert", en: "Link copied" }),
    copyFailed: t({
      de: "Kopieren nicht möglich – Link ist markiert",
      en: "Couldn't copy – the link is selected",
    }),
    openInApp: t({ de: "Direkt in Kalender-App öffnen", en: "Open in calendar app" }),
    apple: t({ de: "iPhone und Mac", en: "iPhone and Mac" }),
    appleSteps: {
      open: t({
        de: "„Direkt in Kalender-App öffnen“ tippen.",
        en: "Tap “Open in calendar app”.",
      }),
      confirm: t({ de: "Abonnieren bestätigen.", en: "Confirm the subscription." }),
      refresh: t({
        de: "Unter „Automatisch aktualisieren“ am besten „Jede Stunde“ wählen.",
        en: "Under “Auto-refresh”, “Every hour” works best.",
      }),
    },
    google: t({ de: "Google Kalender", en: "Google Calendar" }),
    googleSteps: {
      copy: t({ de: "Link kopieren.", en: "Copy the link." }),
      add: t({
        de: "Im Browser: Weitere Kalender → „Per URL“.",
        en: "In the browser: Other calendars → “From URL”.",
      }),
      paste: t({
        de: "Link einfügen. Google gleicht nur alle paar Stunden ab.",
        en: "Paste the link. Google only syncs every few hours.",
      }),
    },
    resetTitle: t({ de: "Link zurücksetzen", en: "Reset link" }),
    resetText: t({
      de: "Erstellt einen neuen Link. Der alte funktioniert danach nicht mehr – auch nicht in bereits eingerichteten Kalendern.",
      en: "Creates a new link. The old one stops working – including in calendars already set up.",
    }),
    resetLink: t({ de: "Neuen Link erstellen", en: "Create new link" }),
    resetConfirm: t({
      de: "Neuen Abo-Link erstellen? Der alte Link funktioniert danach nicht mehr, auch nicht in bereits eingerichteten Kalendern.",
      en: "Create a new subscription link? The old link stops working, including in calendars already set up.",
    }),
  },
} satisfies Dictionary;
