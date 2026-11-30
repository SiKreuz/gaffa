import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "AuthorizePage",
  content: {
    title: t({ de: "App verbinden", en: "Connect app" }),
    unknownApp: t({
      de: "Diese App ist bei Gaffa nicht angemeldet oder will an eine fremde Adresse zurück. Verbinde sie bitte in der App neu.",
      en: "This app isn't registered with Gaffa or wants to return to an unknown address. Please connect it again from the app.",
    }),
  },
} satisfies Dictionary;
