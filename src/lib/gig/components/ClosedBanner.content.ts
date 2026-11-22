import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import bookingContent from "#lib/booking/booking.content.js";

import enumsContent from "../../enums.content";

export default {
  key: "ClosedBanner",
  content: {
    status: enumsContent.content.gigStatus,
    outcome: bookingContent.content.requestOutcome,
    on: insert(t({ de: "am {{date}}", en: "on {{date}}" })),
    onBy: insert(t({ de: "am {{date}} von {{name}}", en: "on {{date}} by {{name}}" })),
    reason: insert(t({ de: "Grund: {{reason}}", en: "Reason: {{reason}}" })),
    reopen: t({ de: "Wieder öffnen", en: "Reopen" }),
  },
} satisfies Dictionary;
