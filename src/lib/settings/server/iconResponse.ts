import { markNote, markRoll } from "@gaffa/ui/mark.js";

export type IconBody = { contentType: string; render: () => BodyInit };

export type AppIcon = { version: number; png: Uint8Array };

const icon32 = (content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 32 32">${content}</svg>`;

export function markOnTile(tile: string, markTransform: string): string {
  return icon32(
    `${tile}<g transform="${markTransform}" fill="#fff"><path fill-rule="evenodd" d="${markRoll}"/><path d="${markNote}"/></g>`,
  );
}

export function iconOnTile(tile: string, { png }: AppIcon): string {
  const href = `data:image/png;base64,${Buffer.from(png).toString("base64")}`;
  return icon32(`${tile}<image width="32" height="32" xlink:href="${href}"/>`);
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
