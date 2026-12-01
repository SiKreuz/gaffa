<script lang="ts">
  import type { Snippet } from "svelte";

  let { class: className, children }: { class?: string; children: Snippet } = $props();
</script>

<span
  data-slot="meta-item"
  class={[
    "flex min-w-0 group-data-truncate/meta:inline before:inline-block before:w-4 before:shrink-0 before:text-center before:content-['·'] group-data-truncate/meta:before:mr-1 group-data-truncate/meta:before:w-auto group-data-truncate/meta:first:before:hidden",
    className,
  ]}
>
  <span class="min-w-0">{@render children()}</span>
</span>
