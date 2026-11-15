import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

export default {
  key: "FileRow",
  content: {
    kind: enumsContent.content.attachmentKind,
    open: t({ de: "Im Browser öffnen", en: "Open in the browser" }),
    download: insert(t({ de: "{{name}} herunterladen", en: "Download {{name}}" })),
    remove: insert(t({ de: "{{name}} löschen", en: "Delete {{name}}" })),
    confirmRemove: insert(t({ de: "„{{name}}“ löschen?", en: "Delete “{{name}}”?" })),
  },
} satisfies Dictionary;
