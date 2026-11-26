import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "act",
  content: {
    city: t({ de: "Stadt", en: "City" }),
    link: t({ de: "Link", en: "Link" }),
  },
} satisfies Dictionary;
