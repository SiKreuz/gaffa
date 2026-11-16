import { accentColor } from "../brandColor";
import { iconResponse, markOnTile } from "./iconResponse";

export function faviconResponse(hex: string, ifNoneMatch: string | null): Response {
  return iconResponse(`"mark-${hex.slice(1).toLowerCase()}"`, ifNoneMatch, {
    contentType: "image/svg+xml",
    render: () =>
      markOnTile(
        `<rect width="32" height="32" rx="8" fill="${accentColor(hex)}"/>`,
        "translate(1 0)",
      ),
  });
}
