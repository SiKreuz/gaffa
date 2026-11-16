import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import messagesContent from "#lib/messages.content.js";

export default {
  key: "LogoForm",
  content: {
    logo: t({ de: "Logo", en: "Logo" }),
    upload: t({ de: "Logo hochladen", en: "Upload a logo" }),
    replace: t({ de: "Logo ersetzen", en: "Replace the logo" }),
    remove: t({ de: "Entfernen", en: "Remove" }),
    hint: t({
      de: "SVG oder PNG, höchstens 512 KB. Wird auf der Seitenleiste gezeigt, am besten hell auf transparent.",
      en: "SVG or PNG, at most 512 KB. Shown in the sidebar, ideally light on transparent.",
    }),
    problems: messagesContent.content.validation,
  },
} satisfies Dictionary;
