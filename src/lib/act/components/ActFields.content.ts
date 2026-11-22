import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

export default {
  key: "ActFields",
  content: {
    name: commonContent.content.name,
    city: t({ de: "Stadt", en: "City" }),
    link: t({ de: "Link", en: "Link" }),
    linkPlaceholder: t({
      de: "Website, Bandcamp, Instagram …",
      en: "Website, Bandcamp, Instagram …",
    }),
    notes: commonContent.content.notes,
  },
} satisfies Dictionary;
