<script lang="ts">
  import { Upload, X } from "@lucide/svelte";
  import type { HTMLInputAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";
  import { button } from "./button.js";
  import { control } from "./control.js";
  import type { ControlVariants } from "./control.js";
  import { controlAttributes, useField } from "./fieldContext.js";
  import { fileInput } from "./fileInput.js";
  import IconButton from "./IconButton.svelte";

  type Props = ControlVariants &
    Omit<HTMLInputAttributes, "class" | "size" | "type" | "value" | "multiple"> & {
      buttonLabel: string;
      emptyText: string;
      clearLabel: string;
      class?: string;
      ref?: HTMLInputElement;
    };

  let {
    tone,
    size,
    buttonLabel,
    emptyText,
    clearLabel,
    class: className,
    ref = $bindable(),
    onchange,
    ...attributes
  }: Props = $props();

  const field = useField();
  const rest = $derived({ ...controlAttributes(field), ...textAttributes(attributes) });

  let fileName = $state<string>();

  const styles = $derived(fileInput({ size, picked: fileName !== undefined }));
  const box = $derived(control({ tone, size, class: styles.box({ class: className }) }));
  const inner = $derived(size === "sm" ? "xs" : "sm");

  function changed(event: Event & { currentTarget: EventTarget & HTMLInputElement }) {
    fileName = event.currentTarget.files?.[0]?.name;
    onchange?.(event);
  }

  export function clear() {
    if (ref) {
      ref.value = "";
      ref.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function forgetRefused() {
    if (rest["aria-invalid"] === "true" && fileName !== undefined) {
      clear();
    }
  }

  function clearAndFocus() {
    clear();
    ref?.focus();
  }

  function forget() {
    fileName = undefined;
  }

  function forgetOnReset(input: HTMLInputElement) {
    const { form } = input;
    if (!form) {
      return;
    }
    form.addEventListener("reset", forget);
    return () => form.removeEventListener("reset", forget);
  }
</script>

<div data-slot="file-input" class={box}>
  <label class={styles.picker()}>
    <input
      {...rest}
      type="file"
      class="sr-only"
      bind:this={ref}
      onclick={forgetRefused}
      onchange={changed}
      {@attach forgetOnReset}
    />
    <span class={button({ variant: "secondary", size: inner })}>
      <Upload />
      {String(buttonLabel)}
    </span>
    <span class={styles.status()}>{fileName ?? String(emptyText)}</span>
  </label>
  {#if fileName !== undefined}
    <IconButton label={clearLabel} size={inner} disabled={rest.disabled} onclick={clearAndFocus}>
      <X />
    </IconButton>
  {/if}
</div>
