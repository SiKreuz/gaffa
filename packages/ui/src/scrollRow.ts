import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const scrollRow = tv({
  slots: {
    root: "min-w-0",
    track: "flex [scrollbar-width:none] overflow-x-auto scroll-px-4 [&::-webkit-scrollbar]:hidden",
  },
  variants: {
    gap: {
      none: { track: "gap-0" },
      sm: { track: "gap-1" },
      md: { track: "gap-2" },
    },
    wrap: {
      never: {},
      sm: { track: "sm:flex-wrap sm:overflow-visible" },
    },
  },
  defaultVariants: { gap: "md", wrap: "never" },
});

export type ScrollRowVariants = VariantProps<typeof scrollRow>;

const fade = "2rem";

export function edgeMask(scroller: HTMLElement): string {
  const start = scroller.scrollLeft > 1;
  const end = scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1;
  if (!start && !end) {
    return "";
  }
  const from = start ? `transparent, black ${fade}` : "black";
  const to = end ? `black calc(100% - ${fade}), transparent` : "black";
  return `linear-gradient(to right, ${from}, ${to})`;
}

export function revealCurrent(scroller: HTMLElement): void {
  const current = scroller.querySelector(
    "[aria-current]:not([aria-current=false]), [aria-pressed=true]",
  );
  if (!(current instanceof HTMLElement)) {
    return;
  }
  const box = scroller.getBoundingClientRect();
  const item = current.getBoundingClientRect();
  if (item.right > box.right) {
    scroller.scrollLeft += item.right - box.right + 16;
  } else if (item.left < box.left) {
    scroller.scrollLeft -= box.left - item.left + 16;
  }
}
