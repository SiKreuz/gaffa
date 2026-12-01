<script lang="ts">
  import type { Snippet } from "svelte";

  import { titleWhenTruncated } from "./truncate.js";

  let { class: className, children }: { class?: string; children: Snippet } = $props();
</script>

<span data-slot="truncate" class={["block truncate", className]} {@attach titleWhenTruncated}>
  {@render children()}
</span>
