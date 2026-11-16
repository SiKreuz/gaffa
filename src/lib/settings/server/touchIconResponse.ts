import { Resvg } from "@resvg/resvg-js";

import { accentHex } from "../brandColor";
import { iconResponse, markOnTile } from "./iconResponse";

const size = 180;

function touchIconPng(hex: string): Uint8Array<ArrayBuffer> {
  const svg = markOnTile(
    `<rect width="32" height="32" fill="${accentHex(hex)}"/>`,
    "translate(3.2 3.2) scale(0.8) translate(1 0)",
  );
  return new Uint8Array(new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng());
}

export function touchIconResponse(hex: string, ifNoneMatch: string | null): Response {
  return iconResponse(`"touch-${hex.slice(1).toLowerCase()}"`, ifNoneMatch, {
    contentType: "image/png",
    render: () => touchIconPng(hex),
  });
}
