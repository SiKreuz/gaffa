import { accentColor } from "../brandColor";
import { iconOnTile, iconResponse, markOnTile } from "./iconResponse";
import type { AppIcon } from "./iconResponse";

export function faviconResponse(
  hex: string,
  icon: AppIcon | undefined,
  ifNoneMatch: string | null,
): Response {
  const contentType = "image/svg+xml";
  if (icon !== undefined) {
    return iconResponse(`"icon-${icon.version}"`, ifNoneMatch, {
      contentType,
      render: () => iconOnTile("", icon),
    });
  }
  return iconResponse(`"mark-${hex.slice(1).toLowerCase()}"`, ifNoneMatch, {
    contentType,
    render: () =>
      markOnTile(
        `<rect width="32" height="32" rx="8" fill="${accentColor(hex)}"/>`,
        "translate(1 0)",
      ),
  });
}
