import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const buttonVariants = [
  "primary",
  "secondary",
  "subtle",
  "danger",
  "toggle",
  "contrast",
  "translucent",
] as const;

export const buttonSizes = ["xs", "sm", "md", "lg", "xl"] as const;

export const button = tv({
  base: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-colors select-none has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-wait [&_svg]:shrink-0 aria-busy:[&>svg:not(.animate-spin)]:hidden",
  variants: {
    variant: {
      primary: "bg-accent text-accent-contrast hover:bg-accent-hover",
      secondary: "border border-border bg-transparent text-text hover:bg-surface-2",
      subtle: "bg-surface-2 text-text hover:bg-border",
      danger:
        "border border-border bg-transparent text-danger hover:border-danger hover:bg-surface-2",
      toggle: "bg-surface-2 text-text hover:bg-border",
      contrast: "bg-text text-bg hover:opacity-90",
      translucent: "bg-text/15 hover:bg-text/25",
    },
    tone: {
      accent: "",
      success: "",
      danger: "",
    },
    size: {
      xs: "h-7 px-2.5 text-xs [&_svg]:size-3.5",
      sm: "h-8 px-3 text-sm [&_svg]:size-3.5",
      md: "h-9 px-3 text-sm [&_svg]:size-4",
      lg: "h-10 px-4 text-sm [&_svg]:size-4",
      xl: "h-12 rounded-xl px-5 text-sm [&_svg]:size-4",
    },
  },
  compoundVariants: [
    {
      variant: "toggle",
      tone: "accent",
      class: "aria-pressed:bg-accent-soft aria-pressed:text-accent",
    },
    {
      variant: "toggle",
      tone: "success",
      class: "aria-pressed:bg-success aria-pressed:text-surface",
    },
    {
      variant: "toggle",
      tone: "danger",
      class: "aria-pressed:bg-danger aria-pressed:text-surface",
    },
  ],
  defaultVariants: { variant: "secondary", tone: "accent", size: "lg" },
});

export type ButtonVariants = VariantProps<typeof button>;
