import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "tour",
  content: {
    tourName: t({ de: "Name der Tour", en: "Tour name" }),
  },
} satisfies Dictionary;
