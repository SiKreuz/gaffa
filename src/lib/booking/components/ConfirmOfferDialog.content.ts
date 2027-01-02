import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import techContent from "#lib/tech/tech.content.js";

export default {
  key: "ConfirmOfferDialog",
  content: {
    withoutEngineer: techContent.content.confirmWithoutEngineer,
    title: t({ de: "Gig bestätigen", en: "Confirm the gig" }),
    intro: t({
      de: "An diesem Tag sind noch andere Optionen offen.",
      en: "Other options are still open on this day.",
    }),
    cancel: commonContent.content.cancel,
    confirm: t({ de: "Bestätigen", en: "Confirm" }),
    confirmWithdrawing: insert(
      t({ de: "Bestätigen und {{count}} zurückziehen", en: "Confirm and withdraw {{count}}" }),
    ),
  },
} satisfies Dictionary;
