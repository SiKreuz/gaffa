<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLSelectAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";
  import { control } from "./control.js";
  import type { ControlVariants } from "./control.js";
  import { controlAttributes, useField } from "./fieldContext.js";

  type Props = ControlVariants &
    Omit<HTMLSelectAttributes, "class" | "size" | "value" | "children"> & {
      class?: string;
      value?: unknown;
      options?: Record<string, string>;
      children?: Snippet;
    };

  let {
    tone,
    size,
    class: className,
    value = $bindable(),
    options = {},
    children,
    ...attributes
  }: Props = $props();

  const field = useField();
  const rest = $derived({ ...controlAttributes(field), ...textAttributes(attributes) });
  const classes = $derived(control({ tone, size, class: className }));
</script>

<select {...rest} bind:value data-slot="select" class={classes}>
  {@render children?.()}
  {#each Object.entries(options) as [key, text] (key)}
    <option value={key}>{text}</option>
  {/each}
</select>
