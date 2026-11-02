import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";

export default {
  key: "DiscordCard",
  content: {
    title: t({ de: "Discord", en: "Discord" }),
    description: t({
      de: "Erinnerung im Kanal der Band",
      en: "Reminder in the band's channel",
    }),
    connected: t({ de: "Verbunden", en: "Connected" }),
    notConfigured: t({ de: "Nicht eingerichtet", en: "Not set up" }),
    askAdmin: t({
      de: "Ein Admin kann hier den Discord-Webhook eintragen. Dann erinnert GigOrga eine Woche vor jedem bestätigten Gig im Kanal.",
      en: "An admin can add the Discord webhook here. GigOrga then reminds the channel a week before every confirmed gig.",
    }),
    setupHint: t({
      de: "Lege in Discord unter Kanal bearbeiten → Integrationen → Webhooks einen Webhook an und füge seine URL hier ein.",
      en: "In Discord, create a webhook under Edit Channel → Integrations → Webhooks and paste its URL here.",
    }),
    webhook: t({ de: "Webhook", en: "Webhook" }),
    webhookLabel: t({ de: "Webhook-URL", en: "Webhook URL" }),
    webhookPlaceholder: t({
      de: "https://discord.com/api/webhooks/…",
      en: "https://discord.com/api/webhooks/…",
    }),
    webhookHint: t({
      de: "Nur Admins sehen die URL. Leer lassen schaltet die Erinnerung ab.",
      en: "Only admins see the URL. Leave it empty to turn the reminder off.",
    }),
    showWebhook: t({ de: "URL anzeigen", en: "Show URL" }),
    hideWebhook: t({ de: "URL verbergen", en: "Hide URL" }),
    reminder: t({ de: "Erinnerung", en: "Reminder" }),
    schedule: t({ de: "Eine Woche vor dem Gig, um 10:00", en: "A week before the gig, at 10:00" }),
    for: t({ de: "Für", en: "For" }),
    forConfirmed: t({ de: "Bestätigte Gigs", en: "Confirmed gigs" }),
    language: t({ de: "Sprache", en: "Language" }),
    localeLabel: t({ de: "Sprache der Nachricht", en: "Message language" }),
    localeHint: t({
      de: "Gilt für alle Erinnerungen im Kanal, unabhängig von der Sprache der App.",
      en: "Applies to every reminder in the channel, whatever language the app is in.",
    }),
    sendTest: t({ de: "Testnachricht senden", en: "Send test message" }),
    testSent: t({ de: "Testnachricht gesendet", en: "Test message sent" }),
    testFailed: t({ de: "Senden fehlgeschlagen", en: "Sending failed" }),
    edit: commonContent.content.edit,
  },
} satisfies Dictionary;
