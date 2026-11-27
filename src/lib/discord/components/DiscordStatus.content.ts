import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "DiscordStatus",
  content: {
    planned: insert(
      t({
        de: "Discord-Erinnerung am {{date}} um {{time}}",
        en: "Discord reminder on {{date}} at {{time}}",
      }),
    ),
    dueToday: insert(
      t({ de: "Discord-Erinnerung heute um {{time}}", en: "Discord reminder today at {{time}}" }),
    ),
    dueTomorrow: insert(
      t({
        de: "Discord-Erinnerung morgen um {{time}}",
        en: "Discord reminder tomorrow at {{time}}",
      }),
    ),
    missed: t({ de: "Discord-Erinnerung nicht gesendet", en: "Discord reminder not sent" }),
    reminded: insert(
      t({ de: "In Discord erinnert am {{date}}", en: "Reminded in Discord on {{date}}" }),
    ),
    sendNow: t({ de: "Jetzt senden", en: "Send now" }),
    resend: t({ de: "Erneut senden", en: "Send again" }),
    sent: t({ de: "Gesendet", en: "Sent" }),
    failed: t({ de: "Senden fehlgeschlagen", en: "Sending failed" }),
  },
} satisfies Dictionary;
