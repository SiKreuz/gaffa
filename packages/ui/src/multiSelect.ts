import { tv } from "tailwind-variants";

import { centeredWithoutAnchor } from "./popover.js";

export const multiSelect = tv({
  slots: {
    trigger:
      "flex cursor-pointer items-center gap-2 text-left [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted",
    text: "min-w-0 flex-1 truncate",
    popover: [
      "inset-auto m-0 mt-1 flex-col gap-0.5 rounded-lg border border-border bg-surface p-1 text-sm text-text open:flex [min-width:anchor-size(width)] [position-area:bottom_span-right] [position-try-fallbacks:flip-block]",
      centeredWithoutAnchor,
    ],
    option: "rounded-md hover:bg-surface-2",
  },
  variants: {
    empty: { true: { text: "text-muted" } },
  },
});
