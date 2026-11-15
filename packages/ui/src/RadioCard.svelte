<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";

  type Props = Omit<HTMLInputAttributes, "type" | "class" | "value"> & {
    label: string;
    description?: string;
    value: string;
    group?: string;
    class?: string;
  };

  let {
    label,
    description,
    value,
    group = $bindable(),
    class: className,
    ...attributes
  }: Props = $props();

  const rest = $derived(textAttributes(attributes));
  const id = $props.id();
</script>

<label
  data-slot="radio-card"
  class={[
    "flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface p-3 transition-colors select-none has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:ring-3 has-focus-visible:ring-accent/25",
    className,
  ]}
>
  <input
    {...rest}
    type="radio"
    {value}
    bind:group
    aria-labelledby="{id}-label"
    aria-describedby={description ? `${id}-description` : undefined}
    class="mt-0.5 size-4 accent-(--accent) outline-none"
  />
  <span class="flex flex-col gap-0.5">
    <span id="{id}-label" class="text-sm font-medium text-text">{label}</span>
    {#if description}
      <span id="{id}-description" class="text-xs text-muted">{description}</span>
    {/if}
  </span>
</label>
