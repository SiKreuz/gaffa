import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const iconButton = tv({
  base: "inline-flex size-9 shrink-0 pointer-coarse:size-11 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4",
  variants: {
    tone: {
      default: "hover:text-text",
      danger: "hover:text-danger",
    },
    grab: {
      true: "cursor-grab touch-none hover:text-text active:cursor-grabbing",
    },
  },
  defaultVariants: { tone: "default" },
});

export type IconButtonVariants = VariantProps<typeof iconButton>;
