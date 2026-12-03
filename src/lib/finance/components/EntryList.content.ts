import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

import financeContent from "../finance.content";

export default {
  key: "EntryList",
  content: {
    categories: enumsContent.content.ledgerCategory,
    band: financeContent.content.scopes.band,
    missingReceipt: t({ de: "Beleg fehlt", en: "Receipt missing" }),
    editEntry: insert(
      t({ de: "{{category}} vom {{date}} bearbeiten", en: "Edit {{category}} from {{date}}" }),
    ),
  },
} satisfies Dictionary;
