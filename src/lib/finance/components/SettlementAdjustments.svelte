<script lang="ts">
  import Message from "@gaffa/ui/Message.svelte";
  import { useIntlayer } from "svelte-intlayer";
  import { SvelteMap } from "svelte/reactivity";

  import type { FrozenEstimate } from "#lib/gig/gig.types.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";

  import EngineerShareForm from "./EngineerShareForm.svelte";

  let {
    planned,
    engineers,
    errors,
    onsaved,
  }: {
    planned: FrozenEstimate | null;
    engineers: { id: UserId; name: string; share: number | null }[];
    errors: { engineerShare?: string; _?: string };
    onsaved: () => void;
  } = $props();

  const content = useIntlayer("SettlementAdjustments");
  const format = useFormat();

  const answers = new SvelteMap<UserId, string | undefined>();
</script>

{#if errors._}
  <Message tone="danger">{errors._}</Message>
{/if}
{#each engineers as { id, name, share } (id)}
  <EngineerShareForm
    {id}
    {name}
    {share}
    error={answers.size === 0 ? errors.engineerShare : answers.get(id)}
    onanswered={(refusal) => answers.set(id, refusal)}
    {onsaved}
  />
{/each}
{#if planned}
  <p class="border-t border-border pt-4 text-sm text-muted">
    {$content.frozenAt({ date: format.dayMonthYear(planned.at) })} · {$content.followsGig}
  </p>
{/if}
