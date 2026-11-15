<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import type { RequestState } from "../status";

  let { request, compact = false }: { request: RequestState; compact?: boolean } = $props();

  const content = useIntlayer("RequestDue");
  const format = useFormat();
</script>

{#if request.kind === "open"}
  <span>{$content.until({ date: format.date(request.answerBy) })}</span>
  {#if !compact}
    <span aria-hidden="true">·</span>
    <span>
      {request.daysLeft === 0 ? $content.dueToday : $content.daysLeft({ count: request.daysLeft })}
    </span>
  {/if}
{:else if request.kind === "overdue"}
  <span class="font-medium text-warning">{$content.overdue}</span>
  {#if compact}
    <span aria-hidden="true">·</span>
    <span>{$content.since({ date: format.date(request.answerBy) })}</span>
  {/if}
{:else if request.kind === "undecided"}
  <span class="font-medium">{$content.undecided}</span>
{/if}
