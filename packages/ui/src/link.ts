import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const link = tv({
  base: "transition-colors",
  variants: {
    variant: {
      inline: "text-accent underline underline-offset-2 hover:text-accent-hover",
      accent: "text-accent hover:underline",
      quiet: "hover:text-accent",
    },
    muted: {
      true: "text-muted",
    },
  },
  defaultVariants: { variant: "inline" },
});

export type LinkVariants = VariantProps<typeof link>;
