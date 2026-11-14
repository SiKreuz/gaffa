import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "WebhookFact",
  content: {
    webhook: t({ de: "Webhook", en: "Webhook" }),
    showWebhook: t({ de: "URL anzeigen", en: "Show URL" }),
    hideWebhook: t({ de: "URL verbergen", en: "Hide URL" }),
  },
} satisfies Dictionary;
