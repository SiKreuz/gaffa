<script lang="ts">
  import type { Snippet } from "svelte";

  import { iconTile } from "./iconTile.js";
  import type { IconTileVariants } from "./iconTile.js";

  let {
    tone,
    size,
    class: className,
    children,
  }: IconTileVariants & { class?: string; children: Snippet } = $props();
</script>

<span data-slot="icon-tile" aria-hidden="true" class={iconTile({ tone, size, class: className })}>
  {@render children()}
</span>
