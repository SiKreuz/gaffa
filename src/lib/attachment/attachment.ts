import type { AttachmentKind } from "#lib/enums.js";
import type { ValidationMessage } from "#lib/forms.js";
import type { GigId, VenueId } from "#lib/ids.js";

export const maxFileSize = 25 * 1024 * 1024;
export const maxFileNameLength = 200;

const kindPatterns: [RegExp, AttachmentKind][] = [
  [/vertrag|contract|agreement/iu, "contract"],
  [/rider|tech/iu, "rider"],
  [/stage ?plot|bühne|buehne/iu, "stagePlot"],
  [/rechnung|invoice|beleg|quittung|receipt/iu, "invoice"],
];

export function guessAttachmentKind(name: string): AttachmentKind {
  return kindPatterns.find(([pattern]) => pattern.test(name))?.[1] ?? "other";
}

const mimeTypes: Record<string, readonly [string, ...string[]]> = {
  pdf: ["application/pdf"],
  png: ["image/png"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  webp: ["image/webp"],
  heic: ["image/heic", "image/heif"],
  gif: ["image/gif"],
  doc: ["application/msword"],
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  xls: ["application/vnd.ms-excel"],
  xlsx: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  odt: ["application/vnd.oasis.opendocument.text"],
  ods: ["application/vnd.oasis.opendocument.spreadsheet"],
  txt: ["text/plain"],
};

const unknownTypes = new Set(["", "application/octet-stream"]);

function fileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

const zipTypes = ["application/zip", "application/x-zip-compressed"] as const;

function allowedTypes(name: string, allowZip: boolean): readonly string[] | undefined {
  const extension = fileExtension(name);
  if (extension === "zip") {
    return allowZip ? zipTypes : undefined;
  }
  return Object.hasOwn(mimeTypes, extension) ? mimeTypes[extension] : undefined;
}

export function baseName(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot <= 0 ? name : name.slice(0, dot);
}

export function mimeTypeOf(name: string): string {
  return allowedTypes(name, true)?.[0] ?? "application/octet-stream";
}

export type FileCandidate = Pick<File, "name" | "type" | "size">;

export function fileProblem(
  { name, type, size }: FileCandidate,
  { allowZip = false } = {},
): ValidationMessage | undefined {
  if (size === 0) {
    return "fileRequired";
  }
  const types = allowedTypes(name, allowZip);
  if (types === undefined || !(unknownTypes.has(type) || types.includes(type))) {
    return "fileTypeNotAllowed";
  }
  if (name.length > maxFileNameLength) {
    return "fileNameTooLong";
  }
  return size > maxFileSize ? "fileTooLarge" : undefined;
}

const imageTypes = new Set(["png", "jpg", "jpeg", "webp", "heic", "gif"]);

export function fileTypeLabel(name: string): string {
  const extension = fileExtension(name);
  return (extension === "jpeg" ? "jpg" : extension).toUpperCase();
}

export function fileTile(name: string): "pdf" | "image" | "document" {
  const extension = fileExtension(name);
  if (extension === "pdf") {
    return "pdf";
  }
  return imageTypes.has(extension) ? "image" : "document";
}

const kindTones = {
  contract: "accent",
  rider: "success",
  stagePlot: "success",
  invoice: "warning",
  other: "neutral",
} as const satisfies Record<AttachmentKind, string>;

export function kindTone(kind: AttachmentKind): (typeof kindTones)[AttachmentKind] {
  return kindTones[kind];
}

const inlineTypes = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

export function opensInline(mimeType: string): boolean {
  return inlineTypes.has(mimeType);
}

export type FileOwner = { gigId: GigId } | { venueId: VenueId };

const moneyKinds: ReadonlySet<AttachmentKind> = new Set<AttachmentKind>(["contract", "invoice"]);

export function crewMaySee({ kind }: { kind: AttachmentKind }): boolean {
  return !moneyKinds.has(kind);
}
