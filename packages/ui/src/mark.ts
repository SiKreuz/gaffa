import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const markRoll =
  "M4 19.5a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M6.2 19.5a6.3 6.3 0 1 0 12.6 0a6.3 6.3 0 1 0-12.6 0M7 19.5a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0M9.3 19.5a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0";

export const markNote =
  "M11.4 19.5a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0-2.2 0ZM18.8 19.5V4H21V19.5ZM21 4c0 3 5 4.2 5 8.6c0 1.5-.5 2.8-1.2 3.8c.3-3.4-2-5.4-3.8-6.2Z";

export const markSizes = ["sm", "md", "lg"] as const;

export const mark = tv({
  base: "shrink-0",
  variants: {
    size: {
      sm: "size-5",
      md: "size-8",
      lg: "size-14",
    },
  },
  defaultVariants: { size: "md" },
});

export type MarkVariants = VariantProps<typeof mark>;
