import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import messagesContent from "#lib/messages.content.js";

export default {
  key: "BrandImageForm",
  content: {
    logo: {
      label: t({ de: "Logo", en: "Logo" }),
      upload: t({ de: "Logo hochladen", en: "Upload a logo" }),
      replace: t({ de: "Logo ersetzen", en: "Replace the logo" }),
      hint: t({
        de: "SVG oder PNG, höchstens 512 KB. Wird auf der Seitenleiste gezeigt, am besten hell auf transparent.",
        en: "SVG or PNG, at most 512 KB. Shown in the sidebar, ideally light on transparent.",
      }),
    },
    icon: {
      label: t({ de: "App-Symbol", en: "App icon" }),
      upload: t({ de: "Symbol hochladen", en: "Upload an icon" }),
      replace: t({ de: "Symbol ersetzen", en: "Replace the icon" }),
      hint: t({
        de: "Quadratisches PNG, mindestens 180 × 180 Pixel, höchstens 512 KB. Ersetzt das Favicon im Browser und das Symbol auf dem Home-Bildschirm.",
        en: "Square PNG, at least 180 × 180 pixels, at most 512 KB. Replaces the browser favicon and the home-screen icon.",
      }),
    },
    remove: t({ de: "Entfernen", en: "Remove" }),
    problems: messagesContent.content.validation,
  },
} satisfies Dictionary;
