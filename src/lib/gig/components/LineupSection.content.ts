import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";

import gigContent from "../gig.content";

export default {
  key: "LineupSection",
  content: {
    title: gigContent.content.lineup,
    link: t({ de: "Link", en: "Link" }),
    linkPlaceholder: t({ de: "Link (Website, Instagram …)", en: "Link (website, Instagram …)" }),
    sharesBackline: t({ de: "teilt Backline", en: "shares backline" }),
    sharesBacklineWithUs: t({ de: "Teilt Backline mit uns", en: "Shares backline with us" }),
    addAct: t({ de: "Act hinzufügen", en: "Add act" }),
    headliner: enumsContent.content.gigType.headliner,
    us: t({ de: "wir", en: "us" }),
    name: commonContent.content.name,
    stageTime: t({ de: "Spielzeit", en: "Stage time" }),
    contact: t({ de: "Kontakt", en: "Contact" }),
  },
} satisfies Dictionary;
