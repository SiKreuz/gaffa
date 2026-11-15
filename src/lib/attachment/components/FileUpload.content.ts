import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";
import messagesContent from "#lib/messages.content.js";

export default {
  key: "FileUpload",
  content: {
    kind: enumsContent.content.attachmentKind,
    problems: messagesContent.content.validation,
    dropHint: t({ de: "Dateien hierher ziehen oder", en: "Drop files here or" }),
    dropNow: t({ de: "Loslassen zum Hinzufügen", en: "Release to add" }),
    choose: t({ de: "Auswählen", en: "Choose" }),
    file: t({ de: "Datei", en: "File" }),
    photo: t({ de: "Foto", en: "Photo" }),
    allowed: t({
      de: "PDF, Bilder, Word, Excel · bis 25 MB pro Datei",
      en: "PDF, images, Word, Excel · up to 25 MB per file",
    }),
    ready: t({ de: "Bereit zum Hochladen", en: "Ready to upload" }),
    kindOf: insert(t({ de: "Art von {{name}}", en: "Kind of {{name}}" })),
    kindHint: t({
      de: "Die Art wird aus dem Dateinamen vorgeschlagen und lässt sich hier ändern.",
      en: "The kind is suggested from the file name and can be changed here.",
    }),
    remove: insert(t({ de: "{{name}} entfernen", en: "Remove {{name}}" })),
    uploaded: t({
      de: plural({ one: "{{count}} Datei hochgeladen", other: "{{count}} Dateien hochgeladen" }),
      en: plural({ one: "{{count}} file uploaded", other: "{{count}} files uploaded" }),
    }),
    uploadFailed: t({ de: "Hochladen fehlgeschlagen", en: "Upload failed" }),
    upload: t({
      de: plural({ one: "{{count}} Datei hochladen", other: "{{count}} Dateien hochladen" }),
      en: plural({ one: "Upload {{count}} file", other: "Upload {{count}} files" }),
    }),
    cancel: commonContent.content.cancel,
  },
} satisfies Dictionary;
