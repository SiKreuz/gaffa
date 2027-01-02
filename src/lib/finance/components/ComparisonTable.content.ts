import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

import financeContent from "../finance.content";

const { result, expected, actual, difference } = financeContent.content;

export default {
  key: "ComparisonTable",
  content: {
    categories: enumsContent.content.ledgerCategory,
    caption: t({ de: "Geplant und tatsächlich", en: "Planned and actual" }),
    position: t({ de: "Position", en: "Item" }),
    result,
    expected,
    actual,
    difference,
  },
} satisfies Dictionary;
