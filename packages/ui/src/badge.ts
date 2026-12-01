import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const badgeTones = ["neutral", "accent", "success", "warning", "danger"] as const;

export const badge = tv({
  base: "inline-flex max-w-full items-center gap-1 rounded-full font-medium [&_svg]:size-3.5",
  variants: {
    tone: {
      neutral: "",
      accent: "",
      success: "",
      warning: "",
      danger: "",
    },
    variant: {
      soft: "",
      solid: "justify-center font-semibold whitespace-nowrap tabular-nums",
    },
    size: {
      sm: "min-w-4.5 px-1 text-[0.65rem] leading-4.5 whitespace-nowrap",
      md: "px-2.5 py-0.5 text-xs",
    },
  },
  compoundVariants: [
    { variant: "soft", tone: "neutral", class: "bg-surface-2 text-muted" },
    { variant: "soft", tone: "accent", class: "bg-accent-soft text-text" },
    { variant: "soft", tone: "success", class: "bg-success-soft text-success" },
    { variant: "soft", tone: "warning", class: "bg-warning-soft text-warning" },
    { variant: "soft", tone: "danger", class: "bg-danger-soft text-danger" },
    { variant: "solid", tone: "neutral", class: "bg-muted text-surface" },
    { variant: "solid", tone: "accent", class: "bg-accent text-accent-contrast" },
    { variant: "solid", tone: "success", class: "bg-success text-surface" },
    { variant: "solid", tone: "warning", class: "bg-warning text-surface" },
    { variant: "solid", tone: "danger", class: "bg-danger text-surface" },
    { variant: "solid", size: "md", class: "min-w-5 px-1.5 py-0" },
  ],
  defaultVariants: { tone: "accent", variant: "soft", size: "md" },
});

export type BadgeVariants = VariantProps<typeof badge>;
