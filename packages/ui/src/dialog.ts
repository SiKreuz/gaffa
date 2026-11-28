import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const dialog = tv({
  base: "m-auto w-[calc(100%-2rem)] rounded-xl border border-border bg-surface text-text backdrop:bg-overlay",
  variants: {
    size: {
      sm: "max-w-sm",
      md: "max-w-md",
      lg: "max-w-2xl",
    },
  },
  defaultVariants: { size: "sm" },
});

export type DialogVariants = VariantProps<typeof dialog>;
