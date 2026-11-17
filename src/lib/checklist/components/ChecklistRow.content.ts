import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import type { CheckSection, DerivedHint, LinkedCheck } from "../checklist.types";

export default {
  key: "ChecklistRow",
  content: {
    checksItself: t({ de: "Hakt sich automatisch ab", en: "Checks itself" }),
    doneChecksItself: t({
      de: "erledigt, hakt sich automatisch ab",
      en: "done, checks itself",
    }),
    openChecksItself: t({ de: "offen, hakt sich automatisch ab", en: "open, checks itself" }),
    doneBy: insert(t({ de: "erledigt von {{name}}", en: "done by {{name}}" })),
    effect: {
      invoice: t({
        de: "setzt Zahlung auf „Rechnung gestellt“",
        en: "sets the payment to “Invoiced”",
      }),
      paid: t({
        de: "setzt Zahlung auf „Gage erhalten“",
        en: "sets the payment to “Fee received”",
      }),
      rentPaid: t({
        de: "setzt Zahlung auf „Miete bezahlt“",
        en: "sets the payment to “Rent paid”",
      }),
      gema: t({ de: "setzt GEMA auf „Gemeldet“", en: "sets GEMA to “Reported”" }),
    } satisfies Record<LinkedCheck, unknown>,
    hint: {
      dealIncomplete: t({ de: "Konditionen unvollständig", en: "Terms incomplete" }),
      noTechContact: t({
        de: "Kein Kontakt mit Rolle „Technik“",
        en: "No contact with the role “Tech”",
      }),
      noSoundEngineer: t({ de: "Noch niemand eingetragen", en: "Nobody entered yet" }),
      getInAndShowMissing: t({ de: "Get-in und Show fehlen", en: "Get-in and show missing" }),
      showMissing: t({ de: "Show fehlt", en: "Show missing" }),
      getInMissing: t({ de: "Get-in fehlt", en: "Get-in missing" }),
      noSongs: t({ de: "Noch keine Songs", en: "No songs yet" }),
      noAccommodation: t({ de: "Noch nichts ausgewählt", en: "Nothing chosen yet" }),
      peopleWithoutBed: t({
        de: "Noch nicht alle haben einen Schlafplatz",
        en: "Not everyone has a place to sleep yet",
      }),
      noCar: t({ de: "Noch kein Auto ausgewählt", en: "No car chosen yet" }),
    } satisfies Record<DerivedHint, unknown>,
    section: {
      deal: t({ de: "Deal", en: "Deal" }),
      contacts: commonContent.content.contacts,
      tech: t({ de: "Technik", en: "Tech" }),
      timetable: t({ de: "Zeitplan", en: "Timetable" }),
      setlist: commonContent.content.setlist,
      accommodation: commonContent.content.accommodation,
      travel: commonContent.content.travel,
    } satisfies Record<CheckSection, unknown>,
  },
} satisfies Dictionary;
