import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const avatar = tv({
  base: "flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-transparent font-bold tracking-tight",
  variants: {
    tone: {
      accent: "bg-accent-soft text-accent",
      side: "bg-side-active",
      success: "border-success bg-success-soft text-success",
      danger: "border-danger bg-danger-soft text-danger",
      open: "border-dashed border-muted bg-surface-2 text-muted",
    },
    size: {
      sm: "size-9 text-xs",
      lg: "size-12 text-base",
    },
    ringed: { true: "ring-2 ring-surface" },
  },
  defaultVariants: { tone: "accent", size: "sm" },
});

export type AvatarVariants = VariantProps<typeof avatar>;

export const avatarSizes = ["sm", "lg"] as const;
