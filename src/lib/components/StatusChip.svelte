<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import type { DisplayStatus } from "#lib/enums.js";

  import StatusDot from "./StatusDot.svelte";

  let { status }: { status: DisplayStatus } = $props();

  const content = useIntlayer("StatusChip");
</script>

<span class="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap">
  <StatusDot {status} />
  {#if status === "cancelled"}
    <del class="text-muted">{$content.status[status]}</del>
  {:else if status === "declined"}
    <span class="text-muted">{$content.status[status]}</span>
  {:else}
    {$content.status[status]}
  {/if}
</span>
