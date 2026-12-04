import { tv } from "tailwind-variants";

export type ComboboxOption<K extends string> = { value: K; label: string; detail?: string };

export type ComboboxCreate<K extends string> = {
  query: string;
  back: () => void;
  select: (value: K) => void;
};

function fold(text: string): string {
  return text.normalize("NFD").replaceAll(/\p{M}/gu, "").toLocaleLowerCase().trim();
}

export function matchOptions<Option extends ComboboxOption<string>>(
  options: readonly Option[],
  query: string,
): Option[] {
  const wanted = fold(query);
  if (wanted === "") {
    return [...options];
  }
  return options.filter(
    (option) => fold(option.label).includes(wanted) || fold(option.detail ?? "").includes(wanted),
  );
}

export function offersCreate(options: readonly ComboboxOption<string>[], query: string): boolean {
  const wanted = fold(query);
  return wanted !== "" && !options.some((option) => fold(option.label) === wanted);
}

export const combobox = tv({
  slots: {
    wrapper: "relative",
    trigger:
      "flex cursor-pointer items-center gap-2 text-left [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted",
    text: "flex min-w-0 flex-1 items-baseline gap-1.5",
    label: "truncate",
    detail: "truncate text-xs text-muted",
    clear:
      "absolute inset-y-0 right-8 my-auto inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent [&_svg]:size-4",
    panel:
      "inset-auto m-0 mt-1 flex-col rounded-lg border p-0 border-border bg-surface text-sm text-text shadow-lg open:flex [min-width:anchor-size(width)] [position-area:bottom_span-right] [position-try-fallbacks:flip-block] max-sm:fixed max-sm:inset-0 max-sm:mt-0 max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:rounded-none max-sm:border-0 max-sm:[position-area:none] sm:unanchored:inset-x-0 sm:unanchored:top-[15vh] sm:unanchored:mx-auto sm:unanchored:mt-0 sm:unanchored:h-fit sm:unanchored:w-[min(28rem,calc(100vw-2rem))]",
    header: "flex items-center gap-1 border-b border-border px-2 py-1.5 sm:hidden",
    title: "text-base font-semibold",
    close:
      "inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-text hover:bg-surface-2 [&_svg]:size-5",
    search:
      "flex items-center gap-2 border-b border-border px-3 py-2 max-sm:mx-4 max-sm:my-3 max-sm:rounded-lg max-sm:border max-sm:focus-within:border-accent [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted",
    input:
      "min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted max-sm:text-base",
    list: "flex max-h-72 flex-col gap-0.5 overflow-y-auto overscroll-contain p-1 max-sm:max-h-none max-sm:flex-1 max-sm:border-t max-sm:border-border max-sm:p-0",
    option:
      "flex cursor-pointer items-baseline gap-2 rounded-md px-2.5 py-1.5 max-sm:min-h-13 max-sm:items-center max-sm:rounded-none max-sm:border-b max-sm:border-border max-sm:px-4 max-sm:text-base aria-selected:bg-surface-2",
    optionDetail: "ml-auto min-w-0 truncate text-xs text-muted max-sm:text-sm",
    empty: "px-2.5 py-1.5 text-muted max-sm:px-4 max-sm:py-3 max-sm:text-base",
    create:
      "sticky bottom-0 flex cursor-pointer items-center gap-2 border-t border-border bg-surface px-3.5 py-2 font-medium text-accent max-sm:min-h-13 max-sm:px-4 max-sm:text-base aria-selected:bg-surface-2 [&_svg]:size-4",
    step: "flex flex-col gap-3 p-3 max-sm:p-4",
    footer: "border-t border-border px-3 py-1.5 text-xs text-muted max-sm:px-4 max-sm:py-3",
  },
  variants: {
    empty: { true: { label: "text-muted" } },
    clearable: { true: { trigger: "pr-16" } },
    hidden: { true: { empty: "sr-only" } },
  },
});
