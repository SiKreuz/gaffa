import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import actContent from "../act.content";

export default {
  key: "ActFields",
  content: {
    name: commonContent.content.name,
    city: actContent.content.city,
    link: actContent.content.link,
    linkPlaceholder: t({
      de: "Website, Bandcamp, Instagram …",
      en: "Website, Bandcamp, Instagram …",
    }),
    notes: commonContent.content.notes,
  },
} satisfies Dictionary;
