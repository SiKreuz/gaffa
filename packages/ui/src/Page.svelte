<script lang="ts">
  import type { Snippet } from "svelte";

  import { page } from "./page.js";
  import type { PageVariants } from "./page.js";

  let {
    width,
    class: className,
    children,
  }: PageVariants & { class?: string; children: Snippet } = $props();
</script>

<div data-slot="page" class={page({ width, class: className })}>
  {@render children()}
</div>
