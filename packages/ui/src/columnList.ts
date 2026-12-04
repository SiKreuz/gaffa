import { getContext, setContext } from "svelte";
import { tv } from "tailwind-variants";

export type ColumnSize = "fit" | "fill" | { fit: string };
export type ColumnListFrom = "sm" | "lg";

export function columnTemplate(columns: readonly ColumnSize[]): string {
  return columns
    .map((column) => {
      if (column === "fit") {
        return "auto";
      }
      if (column === "fill") {
        return "minmax(0,1fr)";
      }
      return `fit-content(${column.fit})`;
    })
    .join(" ");
}

export const columnList = tv({
  slots: {
    root: "flex flex-col",
    list: "flex flex-col",
    row: "",
    header:
      "hidden border-b border-border bg-bg text-xs font-semibold tracking-wider whitespace-nowrap text-muted uppercase",
  },
  variants: {
    from: {
      none: {},
      sm: {
        root: "sm:grid sm:grid-cols-(--columns) sm:gap-x-4",
        list: "sm:col-span-full sm:grid sm:grid-cols-subgrid",
        row: "sm:col-span-full sm:grid sm:grid-cols-subgrid",
        header:
          "sm:sticky sm:top-(--column-list-top,0px) sm:z-10 sm:col-span-full sm:grid sm:grid-cols-subgrid",
      },
      lg: {
        root: "lg:grid lg:grid-cols-(--columns) lg:gap-x-4",
        list: "lg:col-span-full lg:grid lg:grid-cols-subgrid",
        row: "lg:col-span-full lg:grid lg:grid-cols-subgrid",
        header:
          "lg:sticky lg:top-(--column-list-top,0px) lg:z-10 lg:col-span-full lg:grid lg:grid-cols-subgrid",
      },
    },
  },
  defaultVariants: { from: "lg" },
});

const key = Symbol("column-list");

export function setColumnList(from: () => ColumnListFrom): void {
  setContext(key, from);
}

export function getColumnList(): ColumnListFrom | undefined {
  return getContext<(() => ColumnListFrom) | undefined>(key)?.();
}
