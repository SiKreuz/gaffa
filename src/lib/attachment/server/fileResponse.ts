import type { BunFile } from "bun";

import { opensInline } from "../attachment";

function asciiName(name: string): string {
  return name.replaceAll(/[^\u0020-\u007E]|["\\]/gu, "_");
}

function encodedName(name: string): string {
  return encodeURIComponent(name).replaceAll(
    /[!'()*]/gu,
    (char) => `%${(char.codePointAt(0) ?? 0).toString(16).toUpperCase()}`,
  );
}

export function contentDisposition(name: string, download: boolean): string {
  const type = download ? "attachment" : "inline";
  return `${type}; filename="${asciiName(name)}"; filename*=UTF-8''${encodedName(name)}`;
}

export type ServedFile = { name: string; mimeType: string };

export function fileResponse(
  file: BunFile,
  served: ServedFile,
  download: boolean,
  cache = "private, no-cache",
): Response {
  const inline = !download && opensInline(served.mimeType);
  return new Response(file, {
    headers: {
      "Content-Type": served.mimeType,
      "Content-Length": String(file.size),
      "Content-Disposition": contentDisposition(served.name, !inline),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": cache,
    },
  });
}
