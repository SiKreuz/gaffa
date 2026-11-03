import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const control = tv({
  base: "w-full rounded-lg border border-border px-3 text-sm leading-6 transition-colors outline-none placeholder:text-muted focus:border-accent focus:ring-3 focus:ring-accent/25 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:focus:ring-danger/25",
  variants: {
    tone: {
      default: "bg-surface text-text",
      neutral: "bg-surface-2 text-text",
      accent: "bg-accent-soft text-accent",
      success: "bg-success-soft text-success",
      warning: "bg-warning-soft text-warning",
    },
    size: {
      md: "py-2",
      sm: "h-9 py-1",
    },
  },
  defaultVariants: { tone: "default", size: "md" },
});

export type ControlVariants = VariantProps<typeof control>;
