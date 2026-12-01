<script lang="ts">
  import type { Snippet } from "svelte";

  let { class: className, children }: { class?: string; children: Snippet } = $props();
</script>

<span data-slot="avatar-stack" class={["flex *:not-first:-ml-1", className]}>
  {@render children()}
</span>
