<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import type { GigStatus } from "#lib/labels.js";

  import StatusDot from "./StatusDot.svelte";

  let { status }: { status: GigStatus } = $props();

  const content = useIntlayer("StatusChip");
</script>

<span class="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap">
  <StatusDot {status} />
  {#if status === "cancelled"}
    <del class="text-muted">{$content.status[status]}</del>
  {:else}
    {$content.status[status]}
  {/if}
</span>
