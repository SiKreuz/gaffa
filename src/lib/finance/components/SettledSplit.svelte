<script lang="ts">
  import { enhance } from "$app/forms";
  import Avatar from "@gaffa/ui/Avatar.svelte";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { LockOpen } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { failureMessage } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import { mayPost } from "#lib/user/access.svelte.js";
  import { initials } from "#lib/user/initials.js";

  import type { Settlement } from "../finance.types";
  import { settledShortfall } from "../split";

  let { settlement, profit }: { settlement: Settlement; profit: number } = $props();

  const content = useIntlayer("SettledSplit");
  const format = useFormat();
  const headingId = $props.id();

  let error = $state<string | null>(null);

  const reopens = $derived(
    mayPost("?/reopenSettlement") && settlement.shares.every((share) => share.paidAt === null),
  );
  const shortfall = $derived(settledShortfall(settlement, profit));
  const date = $derived(format.dayMonthYear(settlement.at));
</script>

<section aria-labelledby={headingId} class="flex flex-col gap-3 border-t border-border pt-4">
  <div class="flex flex-wrap items-center gap-2">
    <h3 id={headingId}><Badge tone="success">{$content.settled}</Badge></h3>
    <span class="text-sm text-muted">
      {settlement.by === null
        ? $content.stampWithoutName({ date })
        : $content.stamp({ date, name: settlement.by })}
    </span>
  </div>
  {#if settlement.shares.length > 0}
    <ul aria-label={$content.shares} class="flex flex-col divide-y divide-border">
      {#each settlement.shares as share (share.id)}
        <li class="flex items-center gap-3 py-2 text-sm">
          <Avatar src={null} initials={initials(share.person.name)} size="sm" />
          <span class="min-w-0 flex-1 font-medium">{share.person.name}</span>
          {#if share.amount !== 0}
            <Badge size="sm" tone={share.paidAt === null ? "warning" : "success"}>
              {share.paidAt === null ? $content.open : $content.paid}
            </Badge>
          {/if}
          <span class="font-medium tabular-nums">{format.amount(share.amount)}</span>
        </li>
      {/each}
    </ul>
  {/if}
  <dl class="flex items-center justify-between gap-3 text-sm">
    <dt class="text-muted">{$content.bandCut}</dt>
    <dd class="font-medium tabular-nums">{format.amount(settlement.bandCut)}</dd>
  </dl>
  {#if shortfall > 0}
    <Message tone="warning" live={false}>
      {$content.shortfall({ amount: format.amount(shortfall) })}
    </Message>
  {/if}
  {#if reopens}
    <form
      method="POST"
      action="?/reopenSettlement"
      use:enhance={() =>
        async ({ result, update }) => {
          await update();
          error = result.type === "failure" ? failureMessage(result.data) : null;
        }}
      class="flex flex-col items-end gap-2"
    >
      {#if error}
        <Message tone="danger">{error}</Message>
      {/if}
      <Button type="submit" size="sm"><LockOpen />{$content.reopen}</Button>
    </form>
  {/if}
</section>
