import { Resvg } from "@resvg/resvg-js";

import { accentHex } from "../brandColor";
import { iconOnTile, iconResponse, markOnTile } from "./iconResponse";
import type { AppIcon } from "./iconResponse";

const size = 180;

function touchIconSvg(hex: string, icon: AppIcon | undefined): string {
  const tile = `<rect width="32" height="32" fill="${accentHex(hex)}"/>`;
  return icon === undefined
    ? markOnTile(tile, "translate(3.2 3.2) scale(0.8) translate(1 0)")
    : iconOnTile(tile, icon);
}

function touchIconPng(svg: string): Uint8Array<ArrayBuffer> {
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: size },
    font: { loadSystemFonts: false },
  });
  return new Uint8Array(resvg.render().asPng());
}

export function touchIconResponse(
  hex: string,
  icon: AppIcon | undefined,
  ifNoneMatch: string | null,
): Response {
  const color = hex.slice(1).toLowerCase();
  const etag = icon === undefined ? `"touch-${color}"` : `"touch-icon-${icon.version}-${color}"`;
  return iconResponse(etag, ifNoneMatch, {
    contentType: "image/png",
    render: () => touchIconPng(touchIconSvg(hex, icon)),
  });
}
