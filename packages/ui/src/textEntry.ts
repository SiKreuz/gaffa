import { flushSync } from "svelte";

export function settle(node: HTMLInputElement, changed: boolean): void {
  flushSync();
  if (changed) {
    node.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

type Described = { "aria-describedby"?: string | null | undefined };

type EntryParts<Attributes extends Described> = {
  field: Described & { id?: string; "aria-invalid"?: "true" };
  attributes: Attributes;
  message: string | undefined;
  invalid: boolean;
};

export function entryAttributes<Attributes extends Described>({
  field,
  attributes,
  message,
  invalid,
}: EntryParts<Attributes>) {
  const describedBy = [field["aria-describedby"], attributes["aria-describedby"], message]
    .filter(Boolean)
    .join(" ");
  return {
    ...field,
    ...attributes,
    "aria-describedby": describedBy === "" ? undefined : describedBy,
    "aria-invalid": invalid ? ("true" as const) : undefined,
  };
}

export function resetWithForm(restore: () => string) {
  return (node: HTMLInputElement) => {
    const { form } = node;
    if (form === null) {
      return;
    }
    function reset() {
      queueMicrotask(() => {
        node.value = restore();
      });
    }
    form.addEventListener("reset", reset);
    return () => {
      form.removeEventListener("reset", reset);
    };
  };
}

export const systemPicker =
  "absolute inset-0 z-10 hidden size-full cursor-pointer appearance-none text-base opacity-0 pointer-coarse:block";
