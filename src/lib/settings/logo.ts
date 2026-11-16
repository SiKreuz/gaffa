import type { ValidationMessage } from "#lib/forms.js";

export const maxLogoSize = 512 * 1024;

export const logoTypes = { svg: "image/svg+xml", png: "image/png" } as const;

export type LogoFormat = keyof typeof logoTypes;

export const logoAccept = Object.values(logoTypes).join(",");

const unknownTypes = new Set(["", "application/octet-stream"]);

const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];

export function logoContentMatches(bytes: Uint8Array, format: LogoFormat): boolean {
  if (format === "png") {
    return pngSignature.every((byte, index) => bytes[index] === byte);
  }
  return /<svg[\s/>]/iu.test(new TextDecoder().decode(bytes));
}

export function isLogoFormat(extension: string | null): extension is LogoFormat {
  return extension !== null && Object.hasOwn(logoTypes, extension);
}

export function logoFormat({ name, type }: Pick<File, "name" | "type">): LogoFormat | undefined {
  const dot = name.lastIndexOf(".");
  const extension = dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
  if (!isLogoFormat(extension)) {
    return undefined;
  }
  return unknownTypes.has(type) || logoTypes[extension] === type ? extension : undefined;
}

export function logoProblem(
  file: Pick<File, "name" | "type" | "size">,
): ValidationMessage | undefined {
  if (logoFormat(file) === undefined) {
    return "logoTypeNotAllowed";
  }
  if (file.size === 0) {
    return "fileRequired";
  }
  return file.size > maxLogoSize ? "logoTooLarge" : undefined;
}
