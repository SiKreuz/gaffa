<script lang="ts">
  import type { Snippet } from "svelte";

  import { segmented, setSegmented } from "./segmented.js";
  import type { SegmentedVariants } from "./segmented.js";

  let {
    label,
    as = "div",
    tone,
    size,
    class: className,
    children,
  }: SegmentedVariants & {
    label: string;
    as?: "div" | "nav";
    class?: string;
    children: Snippet;
  } = $props();

  setSegmented(() => ({ tone, size }));

  const { track } = $derived(segmented({ tone, size }));
</script>

<svelte:element
  this={as}
  role={as === "div" ? "group" : undefined}
  aria-label={String(label)}
  data-slot="segmented-control"
  class={track({ class: className })}
>
  {@render children()}
</svelte:element>
