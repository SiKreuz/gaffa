import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const iconTile = tv({
  base: "flex shrink-0 items-center justify-center",
  variants: {
    tone: {
      accent: "bg-accent-soft text-accent",
      neutral: "bg-surface-2 text-muted",
    },
    size: {
      sm: "size-8 rounded-lg [&_svg]:size-4",
      md: "size-9 rounded-lg [&_svg]:size-4",
      lg: "size-12 rounded-full [&_svg]:size-5",
    },
  },
  defaultVariants: { tone: "accent", size: "sm" },
});

export type IconTileVariants = VariantProps<typeof iconTile>;
