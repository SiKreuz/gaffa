import { markNote, markRoll } from "@gaffa/ui/mark.js";

import { accentColor } from "../brandColor";

function faviconSvg(hex: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${accentColor(hex)}"/><g transform="translate(1 0)" fill="#fff"><path fill-rule="evenodd" d="${markRoll}"/><path d="${markNote}"/></g></svg>`;
}

function matches(ifNoneMatch: string | null, etag: string): boolean {
  return (ifNoneMatch ?? "")
    .split(",")
    .map((tag) => tag.trim().replace(/^W\//u, ""))
    .some((tag) => tag === etag || tag === "*");
}

export function faviconResponse(hex: string, ifNoneMatch: string | null): Response {
  const etag = `"mark-${hex.slice(1).toLowerCase()}"`;
  const headers = { ETag: etag, "Cache-Control": "public, max-age=300" };
  if (matches(ifNoneMatch, etag)) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(faviconSvg(hex), {
    headers: { ...headers, "Content-Type": "image/svg+xml" },
  });
}
