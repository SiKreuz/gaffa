import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import messagesContent from "#lib/messages.content.js";

export default {
  key: "BandDocumentRow",
  content: {
    version: insert(
      t({ de: "Version {{version}} vom {{date}}", en: "Version {{version}} of {{date}}" }),
    ),
    onEveryGig: t({ de: "An jedem Gig", en: "On every gig" }),
    onEveryGigOf: insert(t({ de: "{{title}} an jedem Gig", en: "{{title}} on every gig" })),
    newVersion: t({ de: "Neue Version", en: "New version" }),
    newVersionOf: insert(t({ de: "Neue Version von {{title}}", en: "New version of {{title}}" })),
    download: insert(t({ de: "{{title}} herunterladen", en: "Download {{title}}" })),
    remove: insert(t({ de: "{{title}} löschen", en: "Delete {{title}}" })),
    confirmDelete: insert(t({ de: "„{{title}}“ löschen?", en: "Delete “{{title}}”?" })),
    problems: messagesContent.content.validation,
  },
} satisfies Dictionary;
