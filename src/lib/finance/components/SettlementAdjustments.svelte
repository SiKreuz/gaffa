<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gaffa/ui/Button.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { RefreshCw } from "@lucide/svelte";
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
  <form
    method="POST"
    action="?/refreshEstimate"
    use:enhance
    class="flex flex-wrap items-center gap-3 border-t border-border pt-4 text-sm"
  >
    <span class="flex-1 text-muted">
      {$content.frozenAt({ date: format.dayMonthYear(planned.at) })} · {$content.refreshHint}
    </span>
    <Button type="submit" size="sm"><RefreshCw />{$content.refresh}</Button>
  </form>
{/if}
