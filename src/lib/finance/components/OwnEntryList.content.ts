import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

export default {
  key: "OwnEntryList",
  content: {
    categories: enumsContent.content.ledgerCategory,
    editEntry: insert(
      t({ de: "{{category}} vom {{date}} bearbeiten", en: "Edit {{category}} from {{date}}" }),
    ),
  },
} satisfies Dictionary;
