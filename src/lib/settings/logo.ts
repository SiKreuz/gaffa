import type { ValidationMessage } from "#lib/forms.js";

export const maxLogoSize = 512 * 1024;

export const logoTypes = { svg: "image/svg+xml", png: "image/png" } as const;

export type LogoFormat = keyof typeof logoTypes;

const brandImages = ["logo", "icon"] as const;

export type BrandImage = (typeof brandImages)[number];

const allowedFormats: Record<BrandImage, readonly LogoFormat[]> = {
  logo: ["svg", "png"],
  icon: ["png"],
};

export function brandImageAccept(kind: BrandImage): string {
  return allowedFormats[kind].map((format) => logoTypes[format]).join(",");
}

const minIconSize = 180;

export type IconShapeProblem = "iconNotSquare" | "iconTooSmall";

export function iconShapeProblem(png: Uint8Array): IconShapeProblem | undefined {
  if (png.length < 24) {
    return "iconNotSquare";
  }
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  const width = view.getUint32(16);
  if (width !== view.getUint32(20)) {
    return "iconNotSquare";
  }
  return width < minIconSize ? "iconTooSmall" : undefined;
}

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

const typeNotAllowed: Record<BrandImage, ValidationMessage> = {
  logo: "logoTypeNotAllowed",
  icon: "iconTypeNotAllowed",
};

export function brandImageFormat(
  file: Pick<File, "name" | "type">,
  kind: BrandImage,
): LogoFormat | undefined {
  const format = logoFormat(file);
  return format !== undefined && allowedFormats[kind].includes(format) ? format : undefined;
}

export function logoProblem(
  file: Pick<File, "name" | "type" | "size">,
  kind: BrandImage,
): ValidationMessage | undefined {
  if (brandImageFormat(file, kind) === undefined) {
    return typeNotAllowed[kind];
  }
  if (file.size === 0) {
    return "fileRequired";
  }
  return file.size > maxLogoSize ? "logoTooLarge" : undefined;
}
