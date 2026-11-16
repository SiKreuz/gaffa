import { accentColor } from "../brandColor";

function faviconSvg(hex: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${accentColor(hex)}"/><path d="M13 22.5a3.5 3.5 0 1 1-2-3.16V9l11-2.5v12.5a3.5 3.5 0 1 1-2-3.16V10l-7 1.6z" fill="#fff"/></svg>`;
}

function matches(ifNoneMatch: string | null, etag: string): boolean {
  return (ifNoneMatch ?? "")
    .split(",")
    .map((tag) => tag.trim().replace(/^W\//u, ""))
    .some((tag) => tag === etag || tag === "*");
}

export function faviconResponse(hex: string, ifNoneMatch: string | null): Response {
  const etag = `"${hex.slice(1).toLowerCase()}"`;
  const headers = { ETag: etag, "Cache-Control": "public, max-age=300" };
  if (matches(ifNoneMatch, etag)) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(faviconSvg(hex), {
    headers: { ...headers, "Content-Type": "image/svg+xml" },
  });
}
