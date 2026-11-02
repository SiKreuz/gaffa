import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "ThemeToggle",
  content: {
    label: t({ de: "Darstellung", en: "Appearance" }),
    system: t({ de: "System", en: "System" }),
    light: t({ de: "Hell", en: "Light" }),
    dark: t({ de: "Dunkel", en: "Dark" }),
  },
} satisfies Dictionary;
