<script lang="ts">
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import type { RequestState } from "../status";

  let { request, compact = false }: { request: RequestState; compact?: boolean } = $props();

  const content = useIntlayer("RequestDue");
  const format = useFormat();
</script>

{#if request.kind === "open"}
  <MetaItem>{$content.until({ date: format.date(request.answerBy) })}</MetaItem>
  {#if !compact}
    <MetaItem>
      {request.daysLeft === 0 ? $content.dueToday : $content.daysLeft({ count: request.daysLeft })}
    </MetaItem>
  {/if}
{:else if request.kind === "overdue"}
  <MetaItem class="font-medium text-warning">{$content.overdue}</MetaItem>
  {#if compact}
    <MetaItem>{$content.since({ date: format.date(request.answerBy) })}</MetaItem>
  {/if}
{:else if request.kind === "undecided"}
  <MetaItem class="font-medium">{$content.undecided}</MetaItem>
{/if}
