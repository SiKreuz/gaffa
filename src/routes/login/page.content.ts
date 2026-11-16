import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "LoginPage",
  content: {
    title: t({ de: "Anmelden", en: "Sign in" }),
    welcome: t({ de: "Willkommen bei GigOrga", en: "Welcome to GigOrga" }),
    intro: insert(
      t({
        de: "Melde dich mit deinem Konto für {{band}} an.",
        en: "Sign in with your account for {{band}}.",
      }),
    ),
    failed: t({
      de: "Anmeldung fehlgeschlagen. Bist du für GigOrga freigeschaltet?",
      en: "Sign-in failed. Have you been given access to GigOrga?",
    }),
    signIn: t({ de: "Mit Pocket ID anmelden", en: "Sign in with Pocket ID" }),
  },
} satisfies Dictionary;
