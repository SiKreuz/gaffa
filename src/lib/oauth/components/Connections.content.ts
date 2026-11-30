import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "Connections",
  content: {
    connectTitle: t({ de: "Claude verbinden", en: "Connect Claude" }),
    connectText: t({
      de: "Mit Claude kannst du viele Gigs, Venues und Buchungen auf einmal eintragen, zum Beispiel aus alten Listen. Claude darf dabei genau das, was du darfst, und löscht nichts.",
      en: "With Claude you can enter many gigs, venues and ledger entries at once, for example from old lists. Claude may do exactly what you may do, and deletes nothing.",
    }),
    serverUrl: t({ de: "Server-Adresse", en: "Server address" }),
    copy: t({ de: "Kopieren", en: "Copy" }),
    copied: t({ de: "Adresse kopiert", en: "Address copied" }),
    copyFailed: t({
      de: "Kopieren nicht möglich – Adresse ist markiert",
      en: "Couldn't copy – the address is selected",
    }),
    claudeApp: t({ de: "Claude (Web, Desktop, Handy)", en: "Claude (web, desktop, mobile)" }),
    claudeAppSteps: t({
      de: "Einstellungen → Konnektoren → Eigenen Konnektor hinzufügen, Adresse einfügen und „Verbinden“ wählen. Danach hier anmelden und erlauben.",
      en: "Settings → Connectors → Add custom connector, paste the address and choose “Connect”. Then sign in here and allow it.",
    }),
    claudeCode: t({ de: "Claude Code", en: "Claude Code" }),
    connectedTitle: t({ de: "Verbundene Apps", en: "Connected apps" }),
    none: t({ de: "Noch keine App verbunden.", en: "No app connected yet." }),
    unnamedApp: t({ de: "Unbenannte App", en: "Unnamed app" }),
    since: insert(t({ de: "Verbunden am {{date}}", en: "Connected on {{date}}" })),
    lastUsed: insert(t({ de: "zuletzt {{date}}", en: "last used {{date}}" })),
    neverUsed: t({ de: "noch nie genutzt", en: "never used" }),
    disconnect: t({ de: "Trennen", en: "Disconnect" }),
    disconnectConfirm: t({
      de: "Verbindung trennen? Die App kann danach nicht mehr auf Gaffa zugreifen, bis du sie neu verbindest.",
      en: "Disconnect? The app can no longer access Gaffa until you connect it again.",
    }),
  },
} satisfies Dictionary;
