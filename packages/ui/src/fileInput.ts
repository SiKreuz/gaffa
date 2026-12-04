import { tv } from "tailwind-variants";

export const fileInput = tv({
  slots: {
    box: "flex items-center gap-1 has-focus-visible:border-accent has-focus-visible:ring-3 has-focus-visible:ring-accent/25 has-aria-invalid:border-danger has-aria-invalid:has-focus-visible:ring-danger/25 has-disabled:opacity-50",
    picker:
      "flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 has-disabled:cursor-not-allowed",
    status: "min-w-0 flex-1 truncate",
  },
  variants: {
    size: {
      md: { box: "p-1" },
      sm: { box: "p-0.5" },
    },
    picked: {
      false: { status: "text-muted" },
      true: { status: "font-medium" },
    },
  },
  defaultVariants: { size: "md", picked: false },
});
