<script lang="ts">
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import type { GigBasics } from "../gig.types";
  import { displayStatus, requestState } from "../status";
  import RequestDue from "./RequestDue.svelte";
  import { statusLineId } from "./statusChange";

  let {
    basics,
    settled,
    today,
  }: {
    basics: GigBasics;
    settled: boolean;
    today: string;
  } = $props();

  const status = $derived(displayStatus({ ...basics, settled }, today));
  const request = $derived(requestState(basics, today));

  const content = useIntlayer("GigMetaLine");
  const format = useFormat();
</script>

<div id={statusLineId} tabindex="-1" class="text-sm text-muted outline-none">
  <MetaLine>
    <MetaItem><StatusChip {status} /></MetaItem>
    {#if request}
      <RequestDue {request} />
    {/if}
    <MetaItem>{$content.gigType[basics.type]}</MetaItem>
    <MetaItem>{format.longDate(basics.date)}</MetaItem>
    <MetaItem>{format.relativeDay(basics.date, today)}</MetaItem>
  </MetaLine>
</div>
