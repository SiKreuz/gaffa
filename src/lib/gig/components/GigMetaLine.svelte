<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import type { GigBasics } from "../gig.types";

  let { basics, today }: { basics: GigBasics; today: string } = $props();

  const content = useIntlayer("GigMetaLine");
  const format = useFormat();
</script>

<div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
  <StatusChip status={basics.status} />
  <span>· {$content.gigType[basics.type]}</span>
  <span>· {format.longDate(basics.date)} · {format.relativeDay(basics.date, today)}</span>
</div>
