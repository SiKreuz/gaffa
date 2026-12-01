<script lang="ts">
  import type { Snippet } from "svelte";

  let { class: className, children }: { class?: string; children: Snippet } = $props();
</script>

<span
  data-slot="meta-item"
  class={[
    "flex min-w-0 group-data-truncate/meta:inline before:inline-block before:w-4 before:shrink-0 before:text-center before:indent-0 before:content-['·']",
    className,
  ]}
>
  <span class="min-w-0">{@render children()}</span>
</span>
