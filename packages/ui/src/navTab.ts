import { tv } from "tailwind-variants";

export const navTab = tv({
  base: "relative inline-flex min-h-11 shrink-0 items-center px-3 text-sm font-medium whitespace-nowrap text-muted transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full hover:text-text aria-[current=page]:text-text aria-[current=page]:after:bg-accent",
});
