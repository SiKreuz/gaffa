<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    id,
    class: className,
    children,
  }: { id?: string; class?: string; children: Snippet } = $props();
</script>

<h1 {id} data-slot="page-title" class={["text-2xl font-semibold tracking-tight", className]}>
  {@render children()}
</h1>
