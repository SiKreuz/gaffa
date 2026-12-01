import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

export const page = tv({
  base: "flex w-full min-w-0 flex-col gap-6",
  variants: {
    width: {
      wide: "",
      reading: "max-w-3xl",
    },
  },
  defaultVariants: { width: "wide" },
});

export type PageVariants = VariantProps<typeof page>;
