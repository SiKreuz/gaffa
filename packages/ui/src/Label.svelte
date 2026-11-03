<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    as = "span",
    id,
    for: htmlFor,
    class: className,
    children,
  }: {
    as?: "label" | "legend" | "span";
    id?: string;
    for?: string;
    class?: string;
    children: Snippet;
  } = $props();
</script>

<svelte:element
  this={as}
  {id}
  for={as === "label" ? htmlFor : undefined}
  data-slot="label"
  class={["text-sm font-medium", className]}
>
  {@render children()}
</svelte:element>
