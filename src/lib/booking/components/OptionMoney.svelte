<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import type { BookingOption } from "../booking.types";
  import { optionMoney } from "../options";

  let { option }: { option: BookingOption } = $props();

  const content = useIntlayer("OptionMoney");
  const format = useFormat();

  const money = $derived(optionMoney(option));
</script>

<span class="font-semibold tabular-nums">
  {#if money.amount === null}
    <span aria-hidden="true">–</span><span class="sr-only">{$content.unknown}</span>
  {:else if money.kind === "fixed"}
    {$content.fixed({ amount: format.money(money.amount) })}
  {:else if money.kind === "door"}
    {$content.door({ amount: format.money(money.amount) })}
  {:else}
    {$content.estimate({ amount: format.money(money.amount) })}
  {/if}
</span>
