<script lang="ts">
  import Message from "@gaffa/ui/Message.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { FrozenEstimate } from "#lib/gig/gig.types.js";
  import { useFormat } from "#lib/i18n/context.js";

  import EngineerShareForm from "./EngineerShareForm.svelte";

  let {
    planned,
    engineer,
    share,
    errors,
    onsaved,
  }: {
    planned: FrozenEstimate | null;
    engineer: string | null;
    share: number | null;
    errors: { engineerShare?: string; _?: string };
    onsaved: () => void;
  } = $props();

  const content = useIntlayer("SettlementAdjustments");
  const format = useFormat();
</script>

{#if errors._}
  <Message tone="danger">{errors._}</Message>
{/if}
{#if engineer !== null}
  <EngineerShareForm name={engineer} {share} error={errors.engineerShare} {onsaved} />
{/if}
{#if planned}
  <p class="border-t border-border pt-4 text-sm text-muted">
    {$content.frozenAt({ date: format.dayMonthYear(planned.at) })} · {$content.followsGig}
  </p>
{/if}
