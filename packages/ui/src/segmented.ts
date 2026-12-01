import { createContext } from "svelte";
import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const segmented = tv({
  slots: {
    track: "grid auto-cols-fr grid-flow-col gap-0.5 rounded-lg p-0.5",
    item: "inline-flex min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 py-1 text-center leading-tight font-medium wrap-anywhere transition-colors",
  },
  variants: {
    tone: {
      surface: {
        track: "bg-surface-2",
        item: "text-muted hover:text-text aria-pressed:bg-surface aria-pressed:text-text aria-pressed:shadow-sm aria-[current=page]:bg-surface aria-[current=page]:text-text aria-[current=page]:shadow-sm",
      },
      side: {
        track: "bg-side-track",
        item: "text-side-muted hover:text-side-text aria-pressed:bg-side-active aria-pressed:text-side-text aria-[current=page]:bg-side-active aria-[current=page]:text-side-text",
      },
    },
    size: {
      sm: { item: "min-h-8 text-xs [&_svg]:size-4" },
      md: { item: "min-h-9 px-3 text-sm [&_svg]:size-4" },
    },
  },
  defaultVariants: { tone: "surface", size: "sm" },
});

export type SegmentedVariants = VariantProps<typeof segmented>;

export const [getSegmented, setSegmented] = createContext<() => SegmentedVariants>();
