<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";

  let {
    class: className,
    children,
    ...attributes
  }: Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> & {
    class?: string;
    children: Snippet;
  } = $props();

  const rest = $derived(textAttributes(attributes));
</script>

<div
  {...rest}
  data-slot="card-body"
  class={["p-5 sm:p-6 [[data-divider=false]+&]:pt-0 sm:[[data-divider=false]+&]:pt-0", className]}
>
  {@render children()}
</div>
