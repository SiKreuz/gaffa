import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";
import messagesContent from "#lib/messages.content.js";

export default {
  key: "BandDocumentsCard",
  content: {
    title: t({ de: "Band-Dokumente", en: "Band documents" }),
    hint: t({
      de: "Einmal hochladen, an jedem Gig griffbereit. Eine neue Version ersetzt die alte überall.",
      en: "Upload once, at hand on every gig. A new version replaces the old one everywhere.",
    }),
    offHint: t({
      de: "Ausgeschaltete Dokumente bleiben hier gespeichert, erscheinen aber nicht an den Gigs.",
      en: "Switched-off documents stay stored here but don't appear on the gigs.",
    }),
    empty: t({ de: "Noch keine Band-Dokumente.", en: "No band documents yet." }),
    add: t({ de: "Dokument hinzufügen", en: "Add document" }),
    file: commonContent.content.file,
    fileInput: commonContent.content.fileInput,
    documentTitle: t({ de: "Titel", en: "Title" }),
    kind: t({ de: "Art", en: "Kind" }),
    kinds: enumsContent.content.attachmentKind,
    suggestedTitle: {
      contract: t({ de: "Vertrag", en: "Contract" }),
      rider: t({ de: "Tech Rider", en: "Tech rider" }),
      stagePlot: t({ de: "Stage Plot", en: "Stage plot" }),
      invoice: t({ de: "Rechnung", en: "Invoice" }),
    },
    problems: messagesContent.content.validation,
    save: commonContent.content.save,
    cancel: commonContent.content.cancel,
  },
} satisfies Dictionary;
