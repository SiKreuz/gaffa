<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";

  type Props = Omit<HTMLInputAttributes, "type" | "class" | "checked"> & {
    label: string;
    checked?: boolean;
    class?: string;
  };

  let { label, checked = $bindable(false), class: className, ...attributes }: Props = $props();

  const rest = $derived(textAttributes(attributes));
</script>

<label
  data-slot="checkbox"
  class={["flex cursor-pointer items-center gap-2.5 text-sm select-none", className]}
>
  <input {...rest} type="checkbox" bind:checked class="size-4 rounded accent-(--accent)" />
  {label}
</label>
