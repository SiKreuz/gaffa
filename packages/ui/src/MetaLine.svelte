<script lang="ts">
  import type { Snippet } from "svelte";

  import { titleWhenTruncated } from "./truncate.js";

  let {
    truncate = false,
    class: className,
    children,
  }: { truncate?: boolean; class?: string; children: Snippet } = $props();
</script>

{#if truncate}
  <span
    data-slot="meta-line"
    data-truncate
    class={["group/meta block truncate -indent-4", className]}
    {@attach titleWhenTruncated}
  >
    {@render children()}
  </span>
{:else}
  <span data-slot="meta-line" class={["block overflow-x-clip", className]}>
    <span class="-ml-4 flex flex-wrap items-baseline gap-y-0.5">
      {@render children()}
    </span>
  </span>
{/if}
