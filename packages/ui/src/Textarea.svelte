<script lang="ts">
  import type { HTMLTextareaAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";
  import { control } from "./control.js";
  import type { ControlVariants } from "./control.js";
  import { controlAttributes, useField } from "./fieldContext.js";

  type Props = ControlVariants &
    Omit<HTMLTextareaAttributes, "class" | "value" | "children"> & {
      class?: string;
      value?: HTMLTextareaAttributes["value"];
    };

  let { tone, size, class: className, value = $bindable(), ...attributes }: Props = $props();

  const field = useField();
  const rest = $derived({ ...controlAttributes(field), ...textAttributes(attributes) });
  const classes = $derived(control({ tone, size, class: className }));
</script>

<textarea {...rest} bind:value data-slot="textarea" class={classes}></textarea>
