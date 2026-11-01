<script lang="ts">
  import StatusChip from "#lib/components/StatusChip.svelte";
  import { formatLongDate, relativeDay } from "#lib/format.js";
  import { gigTypes } from "#lib/labels.js";

  import type { GigBasics } from "../gig.types";

  let { basics, today }: { basics: GigBasics; today: string } = $props();
</script>

<div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
  <StatusChip status={basics.status} />
  <span>· {gigTypes[basics.type]}</span>
  <span>· {formatLongDate(basics.date)} · {relativeDay(basics.date, today)}</span>
</div>
