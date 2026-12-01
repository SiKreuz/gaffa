<script lang="ts">
  import type { Snippet } from "svelte";

  import ScrollRow from "./ScrollRow.svelte";

  let {
    label,
    class: className,
    children,
  }: { label: string; class?: string; children: Snippet } = $props();
</script>

<nav aria-label={String(label)} data-slot="nav-tabs" class={["border-b border-border", className]}>
  <ScrollRow gap="sm">
    {@render children()}
  </ScrollRow>
</nav>
