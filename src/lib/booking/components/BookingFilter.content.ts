import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

export default {
  key: "BookingFilter",
  content: {
    label: t({ de: "Filter", en: "Filter" }),
    all: t({ de: "Alle", en: "All" }),
    status: enumsContent.content.gigStatus,
    due: t({ de: "Nachfassen fällig", en: "Follow-up due" }),
    dueShort: t({ de: "Fällig", en: "Due" }),
  },
} satisfies Dictionary;
