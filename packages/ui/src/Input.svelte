<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";
  import { control } from "./control.js";
  import type { ControlVariants } from "./control.js";
  import { controlAttributes, useField } from "./fieldContext.js";

  type Props = ControlVariants &
    Omit<HTMLInputAttributes, "class" | "size" | "value"> & {
      class?: string;
      value?: HTMLInputAttributes["value"];
      ref?: HTMLInputElement;
    };

  let {
    tone,
    size,
    class: className,
    value = $bindable(),
    ref = $bindable(),
    ...attributes
  }: Props = $props();

  const field = useField();
  const rest = $derived({ ...controlAttributes(field), ...textAttributes(attributes) });
  const classes = $derived(control({ tone, size, class: className }));
</script>

<input {...rest} bind:value bind:this={ref} data-slot="input" class={classes} />
