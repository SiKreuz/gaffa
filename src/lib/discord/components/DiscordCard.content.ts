import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";
import enumsContent from "../../enums.content";

export default {
  key: "DiscordCard",
  content: {
    title: t({ de: "Discord", en: "Discord" }),
    description: t({
      de: "Angebote und Erinnerungen im Kanal der Band",
      en: "Offers and reminders in the band's channel",
    }),
    connected: t({ de: "Verbunden", en: "Connected" }),
    notConfigured: t({ de: "Nicht eingerichtet", en: "Not set up" }),
    askAdmin: t({
      de: "Ein Admin kann hier den Discord-Webhook eintragen. Dann postet Gaffa neue Angebote im Kanal und erinnert vor jedem bestätigten Gig.",
      en: "An admin can add the Discord webhook here. Gaffa then posts new offers to the channel and reminds it before every confirmed gig.",
    }),
    setupHint: t({
      de: "Lege in Discord unter Kanal bearbeiten → Integrationen → Webhooks einen Webhook an und füge seine URL hier ein.",
      en: "In Discord, create a webhook under Edit Channel → Integrations → Webhooks and paste its URL here.",
    }),
    webhookLabel: t({ de: "Webhook-URL", en: "Webhook URL" }),
    webhookPlaceholder: t({
      de: "https://discord.com/api/webhooks/…",
      en: "https://discord.com/api/webhooks/…",
    }),
    webhookHint: t({
      de: "Nur Admins sehen die URL. Leer lassen schaltet alle Nachrichten ab.",
      en: "Only admins see the URL. Leave it empty to turn every message off.",
    }),
    reminder: t({ de: "Erinnerung", en: "Reminder" }),
    schedule: t({
      de: plural({
        one: "Am Tag vor dem Gig, um {{time}}",
        other: "{{count}} Tage vor dem Gig, um {{time}}",
      }),
      en: plural({
        one: "The day before the gig, at {{time}}",
        other: "{{count}} days before the gig, at {{time}}",
      }),
    }),
    scheduleSameDay: insert(
      t({ de: "Am Tag des Gigs, um {{time}}", en: "On the day of the gig, at {{time}}" }),
    ),
    reminderDaysLabel: t({ de: "Tage vor dem Gig", en: "Days before the gig" }),
    reminderDaysHint: t({
      de: "Bei bestätigten Gigs geht die Erinnerung so viele Tage vorher in den Kanal; 0 heißt am Tag des Gigs (0 bis 60).",
      en: "For confirmed gigs, the reminder goes to the channel this many days ahead; 0 means on the day of the gig (0 to 60).",
    }),
    postTimeLabel: t({ de: "Uhrzeit", en: "Time" }),
    postTimeHint: t({
      de: "Um diese Uhrzeit gehen alle täglichen Erinnerungen raus, auch die an offene Angebote.",
      en: "Every daily reminder goes out at this time, including those for open offers.",
    }),
    gigReminderGroup: t({ de: "Gig-Erinnerung", en: "Gig reminder" }),
    requestsOff: t({ de: "Werden nicht gepostet", en: "Not posted" }),
    for: t({ de: "Für", en: "For" }),
    forConfirmed: t({ de: "Bestätigte Gigs", en: "Confirmed gigs" }),
    language: t({ de: "Sprache", en: "Language" }),
    localeLabel: t({ de: "Sprache der Nachricht", en: "Message language" }),
    localeHint: t({
      de: "Gilt für alle Nachrichten, unabhängig von der Sprache der App.",
      en: "Applies to every message, whatever language the app is in.",
    }),
    sendTest: t({ de: "Testnachricht senden", en: "Send test message" }),
    testSent: t({ de: "Testnachricht gesendet", en: "Test message sent" }),
    testFailed: t({ de: "Senden fehlgeschlagen", en: "Sending failed" }),
    noticesGroup: t({ de: "Statusänderungen", en: "Status changes" }),
    noticeConfirmedLabel: t({ de: "Zusage melden", en: "Post confirmations" }),
    noticeConfirmedHint: t({
      de: "Postet eine Nachricht, sobald ein Gig auf „Bestätigt“ gesetzt wird.",
      en: "Posts a message as soon as a gig is set to “Confirmed”.",
    }),
    noticeDeclinedLabel: t({ de: "Ablehnung melden", en: "Post declines" }),
    noticeDeclinedHint: t({
      de: "Postet eine Nachricht, wenn ein Angebot abgelehnt wird.",
      en: "Posts a message when an offer is declined.",
    }),
    noticeCancelledLabel: t({ de: "Absage melden", en: "Post cancellations" }),
    noticeCancelledHint: t({
      de: "Postet eine Nachricht, wenn ein bestätigter Gig abgesagt wird.",
      en: "Posts a message when a confirmed gig is cancelled.",
    }),
    notices: t({ de: "Statusänderungen", en: "Status changes" }),
    gigStatus: enumsContent.content.gigStatus,
    edit: commonContent.content.edit,
  },
} satisfies Dictionary;
