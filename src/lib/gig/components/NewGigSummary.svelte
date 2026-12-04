<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import Fact from "@gaffa/ui/Fact.svelte";
  import FactList from "@gaffa/ui/FactList.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import type { RequestPlan } from "#lib/discord/discord.types.js";
  import type { GigType } from "#lib/enums.js";

  import type { NewGigStage } from "../newGig.schema";

  let {
    stage,
    type,
    count,
    request,
    answerBy,
    dayOpen,
  }: {
    stage: NewGigStage;
    type: GigType;
    count: number;
    request: RequestPlan;
    answerBy: string;
    dayOpen: boolean;
  } = $props();

  const content = useIntlayer("NewGigSummary");
</script>

<Card as="section" padding="lg" class="flex flex-col gap-4">
  <div class="flex items-center justify-between gap-2">
    <h2 class="text-base font-semibold">{$content.title}</h2>
    <StatusChip status={stage} />
  </div>
  <FactList columns={2}>
    <Fact label={$content.typeLabel}>{$content.type[type]}</Fact>
    <Fact label={$content.datesLabel}>
      {#if dayOpen}{$content.dayOpen}{:else if count === 0}{$content.noDate}{:else}{$content.dates({
          count,
        })}{/if}
    </Fact>
  </FactList>
  <div class="flex flex-col gap-2 border-t border-border pt-4">
    <h3 class="text-xs font-semibold tracking-wide text-muted uppercase">{$content.after}</h3>
    <ul class="flex list-disc flex-col gap-1 pl-4 text-sm">
      {#if stage === "requested"}
        <li>{$content.next.requested.booking}</li>
        <li>{$content.next.requested.followUp}</li>
        <li>{$content.next.requested.quiet}</li>
      {:else if stage === "pending"}
        {#if request === null}
          <li>{$content.next.pending.app}</li>
        {:else if request.reminderDays === null || answerBy === ""}
          <li>{$content.discordAsks}</li>
        {:else}
          <li>{$content.discordReminds({ count: request.reminderDays })}</li>
        {/if}
        <li>{$content.next.route}</li>
      {:else}
        {#if request !== null}<li>{$content.next.confirmed.discord}</li>{/if}
        <li>{$content.next.confirmed.calendar}</li>
        <li>{$content.next.route}</li>
      {/if}
    </ul>
  </div>
</Card>
