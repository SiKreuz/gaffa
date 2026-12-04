import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "ControlLocaleProvider",
  content: {
    datePlaceholder: t({ de: "TT.MM.JJJJ", en: "MM/DD/YYYY" }),
    timePlaceholder: t({ de: "hh:mm", en: "hh:mm" }),
    openCalendar: t({ de: "Kalender öffnen", en: "Open calendar" }),
    previousMonth: t({ de: "Vorheriger Monat", en: "Previous month" }),
    nextMonth: t({ de: "Nächster Monat", en: "Next month" }),
    invalidDate: t({
      de: "Bitte ein Datum wie 24.12.2026 eingeben.",
      en: "Enter a date like 12/24/2026.",
    }),
    invalidTime: t({
      de: "Bitte eine Uhrzeit wie 19:30 eingeben.",
      en: "Enter a time like 19:30.",
    }),
    notBefore: insert(t({ de: "Frühestens am {{date}}.", en: "No earlier than {{date}}." })),
    notAfter: insert(t({ de: "Spätestens am {{date}}.", en: "No later than {{date}}." })),
  },
} satisfies Dictionary;
