import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "DiscordRequestStatus",
  content: {
    unsent: t({
      de: "Anfrage noch nicht in Discord gepostet",
      en: "Request not posted to Discord yet",
    }),
    posted: insert(t({ de: "Anfrage gepostet am {{date}}", en: "Request posted on {{date}}" })),
    sendNow: t({ de: "Jetzt senden", en: "Send now" }),
    sent: t({ de: "Gesendet", en: "Sent" }),
    failed: t({ de: "Senden fehlgeschlagen", en: "Sending failed" }),
  },
} satisfies Dictionary;
