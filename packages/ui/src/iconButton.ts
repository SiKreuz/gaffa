import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const iconButton = tv({
  base: "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&_svg]:size-4",
  variants: {
    tone: {
      default: "hover:text-text",
      danger: "hover:text-danger",
    },
    size: {
      md: "size-9 pointer-coarse:size-11",
      sm: "relative size-8 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5",
      xs: "relative size-7 pointer-coarse:after:absolute pointer-coarse:after:-inset-2",
    },
    grab: {
      true: "cursor-grab touch-none hover:text-text active:cursor-grabbing",
    },
  },
  defaultVariants: { tone: "default", size: "md" },
});

export type IconButtonVariants = VariantProps<typeof iconButton>;
