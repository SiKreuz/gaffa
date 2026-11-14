<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import type { InvoiceStatus } from "#lib/enums.js";
  import { useFormat } from "#lib/i18n/context.js";

  import type { GigBasics } from "../gig.types";
  import { displayStatus } from "../status";
  import { statusLineId } from "./statusChange";

  let {
    basics,
    invoiceStatus,
    today,
  }: { basics: GigBasics; invoiceStatus: InvoiceStatus; today: string } = $props();

  const status = $derived(displayStatus({ ...basics, invoiceStatus }, today));

  const content = useIntlayer("GigMetaLine");
  const format = useFormat();
</script>

<div
  id={statusLineId}
  tabindex="-1"
  class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted outline-none"
>
  <StatusChip {status} />
  <span>· {$content.gigType[basics.type]}</span>
  <span>· {format.longDate(basics.date)} · {format.relativeDay(basics.date, today)}</span>
</div>
