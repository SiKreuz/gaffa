import { tv } from "tailwind-variants";

export const popover = tv({
  base: "inset-auto m-0 mt-1 max-h-80 min-w-56 flex-col overflow-y-auto gap-0.5 rounded-lg border border-border bg-surface p-1 text-sm text-text shadow-lg open:flex [position-area:bottom_span-left] [position-try-fallbacks:flip-block,flip-inline]",
});

export type PopoverTrigger = {
  popovertarget: string;
  "aria-expanded": boolean;
  style: string;
};
