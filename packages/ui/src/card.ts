import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const cardPaddings = ["none", "sm", "md", "lg"] as const;

export const card = tv({
  base: "rounded-xl border border-border bg-surface text-text",
  variants: {
    padding: {
      none: "",
      sm: "p-3 sm:p-4",
      md: "p-4 sm:p-5",
      lg: "p-5 sm:p-6",
    },
    divided: {
      true: "divide-y divide-border overflow-hidden",
    },
  },
  defaultVariants: { padding: "none" },
});

export type CardVariants = VariantProps<typeof card>;
