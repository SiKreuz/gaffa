import { Locales } from "intlayer";
import type { IntlayerConfig } from "intlayer";

export default {
  content: { codeDir: ["src"], contentDir: ["src"] },
  editor: { enabled: false },
  internationalization: {
    defaultLocale: Locales.GERMAN,
    locales: [Locales.GERMAN, Locales.ENGLISH],
    strictMode: "strict",
  },
  routing: { enableProxy: false, mode: "no-prefix", storage: { type: "cookie", name: "locale" } },
} satisfies IntlayerConfig;
