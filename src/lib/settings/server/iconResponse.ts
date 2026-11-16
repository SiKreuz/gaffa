import { markNote, markRoll } from "@gaffa/ui/mark.js";

export type IconBody = { contentType: string; render: () => BodyInit };

export function markOnTile(tile: string, markTransform: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${tile}<g transform="${markTransform}" fill="#fff"><path fill-rule="evenodd" d="${markRoll}"/><path d="${markNote}"/></g></svg>`;
}

function matches(ifNoneMatch: string | null, etag: string): boolean {
  return (ifNoneMatch ?? "")
    .split(",")
    .map((tag) => tag.trim().replace(/^W\//u, ""))
    .some((tag) => tag === etag || tag === "*");
}

export function iconResponse(etag: string, ifNoneMatch: string | null, body: IconBody): Response {
  const headers = { ETag: etag, "Cache-Control": "public, max-age=300" };
  if (matches(ifNoneMatch, etag)) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(body.render(), {
    headers: { ...headers, "Content-Type": body.contentType },
  });
}
