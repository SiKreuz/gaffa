import { logoTypes } from "../logo";
import type { LogoFormat } from "../logo";

const svgPolicy = "default-src 'none'; style-src 'unsafe-inline'; sandbox";

export function logoResponse(file: Blob, format: LogoFormat): Response {
  const headers = new Headers({
    "Content-Type": logoTypes[format],
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, max-age=31536000, immutable",
  });
  if (format === "svg") {
    headers.set("Content-Security-Policy", svgPolicy);
  }
  return new Response(file, { headers });
}
