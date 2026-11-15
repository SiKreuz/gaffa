<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";

  type Props = Omit<HTMLInputAttributes, "type" | "class" | "checked" | "role"> & {
    label: string;
    checked?: boolean;
    class?: string;
  };

  let { label, checked = $bindable(false), class: className, ...attributes }: Props = $props();

  const rest = $derived(textAttributes(attributes));
</script>

<label
  data-slot="switch"
  class={["inline-flex cursor-pointer items-center gap-2.5 text-sm select-none", className]}
>
  <input {...rest} type="checkbox" role="switch" bind:checked class="peer sr-only" />
  <span
    aria-hidden="true"
    class="relative h-5 w-9 shrink-0 rounded-full bg-border transition-colors duration-150 peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-disabled:cursor-not-allowed peer-disabled:opacity-50 after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-surface after:shadow-sm after:transition-transform after:duration-150 peer-checked:after:translate-x-4 motion-reduce:transition-none motion-reduce:after:transition-none"
  ></span>
  {String(label)}
</label>
