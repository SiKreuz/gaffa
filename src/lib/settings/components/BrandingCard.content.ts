import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "BrandingCard",
  content: {
    title: t({ de: "Erscheinungsbild", en: "Appearance" }),
    description: t({
      de: "Name der Band. Nur Admins.",
      en: "The band's name. Admins only.",
    }),
    bandName: t({ de: "Bandname", en: "Band name" }),
    bandNameHint: t({
      de: "Erscheint in der Seitenleiste, beim Login, auf Tagesplan, Setlist und im Kalender-Abo.",
      en: "Shown in the sidebar, at sign-in, on the day sheet, the setlist and in the calendar feed.",
    }),
  },
} satisfies Dictionary;
