import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";
import enumsContent from "../../enums.content";

export default {
  key: "DiscordCard",
  content: {
    title: t({ de: "Discord", en: "Discord" }),
    description: t({
      de: "Anfragen und Erinnerungen im Kanal der Band",
      en: "Requests and reminders in the band's channel",
    }),
    connected: t({ de: "Verbunden", en: "Connected" }),
    notConfigured: t({ de: "Nicht eingerichtet", en: "Not set up" }),
    askAdmin: t({
      de: "Ein Admin kann hier den Discord-Webhook eintragen. Dann postet GigOrga neue Anfragen im Kanal und erinnert vor jedem bestätigten Gig.",
      en: "An admin can add the Discord webhook here. GigOrga then posts new requests to the channel and reminds it before every confirmed gig.",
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
        one: "Am Tag vor dem Gig, um 10:00",
        other: "{{count}} Tage vor dem Gig, um 10:00",
      }),
      en: plural({
        one: "The day before the gig, at 10:00",
        other: "{{count}} days before the gig, at 10:00",
      }),
    }),
    reminderDaysLabel: t({ de: "Tage vor dem Gig", en: "Days before the gig" }),
    reminderDaysHint: t({
      de: "Bei bestätigten Gigs geht die Erinnerung so viele Tage vorher um 10:00 in den Kanal (1 bis 60).",
      en: "For confirmed gigs, the reminder goes to the channel this many days ahead, at 10:00 (1 to 60).",
    }),
    gigReminderGroup: t({ de: "Gig-Erinnerung", en: "Gig reminder" }),
    requestsGroup: t({ de: "Anfragen", en: "Requests" }),
    requestPingLabel: t({ de: "Neue Anfragen posten", en: "Post new requests" }),
    requestPingHint: t({
      de: "Sobald ein Gig als Anfrage angelegt oder wieder geöffnet wird, fragt GigOrga im Kanal, wer kann. Einmal pro Gig.",
      en: "As soon as a gig is created as a request or reopened, GigOrga asks the channel who can make it. Once per gig.",
    }),
    answerReminderLabel: t({ de: "An offene Antworten erinnern", en: "Remind about open answers" }),
    answerReminderHint: t({
      de: "Nennt im Kanal, wer bei einer Anfrage noch nicht geantwortet hat.",
      en: "Names in the channel who hasn't answered a request yet.",
    }),
    answerReminderDaysLabel: t({ de: "Tage vor „Antwort bis“", en: "Days before “answer by”" }),
    answerReminderDaysHint: t({
      de: "Die Erinnerung geht so viele Tage vor dem Antwort-Datum um 10:00 raus (1 bis 14).",
      en: "The reminder goes out this many days before the answer-by date, at 10:00 (1 to 14).",
    }),
    pingEveryoneLabel: t({ de: "@everyone anpingen", en: "Ping @everyone" }),
    pingEveryoneHint: t({
      de: "Sonst kommen die Nachrichten still, ohne Push-Benachrichtigung.",
      en: "Otherwise the messages arrive silently, without a push notification.",
    }),
    requests: t({ de: "Anfragen", en: "Requests" }),
    requestsOn: t({ de: "Werden im Kanal gepostet", en: "Posted to the channel" }),
    requestsOff: t({ de: "Werden nicht gepostet", en: "Not posted" }),
    answerReminder: t({ de: "Antwort-Erinnerung", en: "Answer reminder" }),
    answerSchedule: t({
      de: plural({
        one: "Am Tag vor „Antwort bis“, um 10:00",
        other: "{{count}} Tage vor „Antwort bis“, um 10:00",
      }),
      en: plural({
        one: "The day before “answer by”, at 10:00",
        other: "{{count}} days before “answer by”, at 10:00",
      }),
    }),
    answerReminderOff: t({ de: "Aus", en: "Off" }),
    notify: t({ de: "Benachrichtigt", en: "Notifies" }),
    notifyEveryone: t({ de: "@everyone", en: "@everyone" }),
    notifyNobody: t({ de: "Niemand (still)", en: "Nobody (silent)" }),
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
      de: "Postet eine Nachricht, wenn eine Anfrage abgelehnt wird.",
      en: "Posts a message when a request is declined.",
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
