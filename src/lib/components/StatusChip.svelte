<script lang="ts">
  import { gigStatuses } from "#lib/labels.js";
  import type { GigStatus } from "#lib/labels.js";

  import StatusDot from "./StatusDot.svelte";

  let { status }: { status: GigStatus } = $props();
</script>

<span class="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap">
  <StatusDot {status} />
  {#if status === "cancelled"}
    <del class="text-muted">{gigStatuses[status]}</del>
  {:else}
    {gigStatuses[status]}
  {/if}
</span>
