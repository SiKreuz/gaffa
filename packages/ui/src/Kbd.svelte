<script lang="ts">
  import type { Snippet } from "svelte";

  let { class: className, children }: { class?: string; children: Snippet } = $props();
</script>

<kbd
  data-slot="kbd"
  aria-hidden="true"
  class={[
    "rounded border border-border bg-surface-2 px-1 font-sans text-xs font-medium text-muted pointer-coarse:hidden",
    className,
  ]}
>
  {@render children()}
</kbd>
