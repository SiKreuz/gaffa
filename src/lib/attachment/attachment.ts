import type { AttachmentKind } from "#lib/enums.js";
import type { ValidationMessage } from "#lib/forms.js";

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

function allowedTypes(name: string): readonly string[] | undefined {
  return Object.hasOwn(mimeTypes, fileExtension(name)) ? mimeTypes[fileExtension(name)] : undefined;
}

export function mimeTypeOf(name: string): string {
  return allowedTypes(name)?.[0] ?? "application/octet-stream";
}

export type FileCandidate = Pick<File, "name" | "type" | "size">;

export function fileProblem({ name, type, size }: FileCandidate): ValidationMessage | undefined {
  const types = allowedTypes(name);
  if (types === undefined || !(unknownTypes.has(type) || types.includes(type))) {
    return "fileTypeNotAllowed";
  }
  if (name.length > maxFileNameLength) {
    return "fileNameTooLong";
  }
  if (size === 0) {
    return "fileRequired";
  }
  return size > maxFileSize ? "fileTooLarge" : undefined;
}
