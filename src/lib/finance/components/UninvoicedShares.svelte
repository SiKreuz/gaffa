<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import type { ShareLine } from "../invoice.types";

  let { people }: { people: { person: ShareLine["person"]; amount: number }[] } = $props();

  const content = useIntlayer("UninvoicedShares");
  const format = useFormat();
</script>

<Card padding="md" class="flex flex-col gap-1 text-sm">
  <p class="font-semibold">{$content.title}</p>
  <MetaLine>
    {#each people as { person, amount } (person.id)}
      <MetaItem>
        {person.name}
        <span class="tabular-nums">{format.amount(amount)}</span>
      </MetaItem>
    {/each}
  </MetaLine>
</Card>
