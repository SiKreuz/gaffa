import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "LoginPage",
  content: {
    title: t({ de: "Anmelden", en: "Sign in" }),
    welcome: t({ de: "Willkommen bei Gaffa", en: "Welcome to Gaffa" }),
    tagline: t({ de: "hält jeden Gig zusammen", en: "holds every gig together" }),
    intro: insert(
      t({
        de: "Melde dich mit deinem Konto für {{band}} an.",
        en: "Sign in with your account for {{band}}.",
      }),
    ),
    failure: {
      refused: t({
        de: "Anmeldung fehlgeschlagen. Bist du für Gaffa freigeschaltet?",
        en: "Sign-in failed. Have you been given access to Gaffa?",
      }),
      unavailable: t({
        de: "Pocket ID ist gerade nicht erreichbar. Versuch es später noch einmal.",
        en: "Pocket ID can't be reached right now. Please try again later.",
      }),
    },
    signIn: t({ de: "Mit Pocket ID anmelden", en: "Sign in with Pocket ID" }),
  },
} satisfies Dictionary;
