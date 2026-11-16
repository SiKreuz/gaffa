<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import type { DealType, InvoiceStatus } from "#lib/enums.js";
  import { useFormat } from "#lib/i18n/context.js";

  import type { GigBasics } from "../gig.types";
  import { displayStatus, requestState } from "../status";
  import RequestDue from "./RequestDue.svelte";
  import { statusLineId } from "./statusChange";

  let {
    basics,
    invoiceStatus,
    dealType,
    today,
  }: {
    basics: GigBasics;
    invoiceStatus: InvoiceStatus;
    dealType: DealType;
    today: string;
  } = $props();

  const status = $derived(displayStatus({ ...basics, invoiceStatus, dealType }, today));
  const request = $derived(requestState(basics, today));

  const content = useIntlayer("GigMetaLine");
  const format = useFormat();
</script>

<div
  id={statusLineId}
  tabindex="-1"
  class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted outline-none"
>
  <StatusChip {status} />
  {#if request}
    <span aria-hidden="true">·</span>
    <RequestDue {request} />
  {/if}
  <span>· {$content.gigType[basics.type]}</span>
  <span>· {format.longDate(basics.date)} · {format.relativeDay(basics.date, today)}</span>
</div>
