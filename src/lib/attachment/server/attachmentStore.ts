import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";

import type { FileOwner } from "../attachment";

const safeSegment = /^[\w-]+$/u;

export type Folder = readonly string[];

export function gigFolder(gigId: string): Folder {
  return ["attachments", gigId];
}

export function venueFolder(venueId: string): Folder {
  return ["attachments", "venues", venueId];
}

export const bandDocumentFolder: Folder = ["band-documents"];

export const brandingFolder: Folder = ["branding"];

export function ownerFolder(owner: FileOwner): Folder {
  return "gigId" in owner ? gigFolder(owner.gigId) : venueFolder(owner.venueId);
}

function pathOf(dataDir: string, segments: Folder): string {
  const unsafe = segments.find((segment) => !safeSegment.test(segment));
  if (unsafe !== undefined) {
    throw new Error(`Unsafe path segment: ${unsafe}`);
  }
  return join(dataDir, ...segments);
}

export function filePath(dataDir: string, folder: Folder, id: string): string {
  return pathOf(dataDir, [...folder, id]);
}

export async function saveFile(dataDir: string, folder: Folder, id: string, file: Blob) {
  await mkdir(pathOf(dataDir, folder), { recursive: true });
  await Bun.write(filePath(dataDir, folder, id), file);
}

export async function removeFile(dataDir: string, folder: Folder, id: string): Promise<void> {
  await rm(filePath(dataDir, folder, id), { force: true });
}

export async function removeFolder(dataDir: string, folder: Folder): Promise<void> {
  await rm(pathOf(dataDir, folder), { recursive: true, force: true });
}
