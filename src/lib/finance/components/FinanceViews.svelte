<script lang="ts">
  import { resolve } from "$app/paths";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { FinanceView } from "../finance";

  let { view }: { view: FinanceView | "payouts" } = $props();

  const content = useIntlayer("FinanceViews");
</script>

<SegmentedControl as="nav" label={$content.views} size="md" class="self-start">
  <SegmentedItem
    href={resolve("/finances")}
    active={view === "settlements"}
    data-sveltekit-noscroll
  >
    {$content.settlements}
  </SegmentedItem>
  <SegmentedItem
    href="{resolve('/finances')}?view=mine"
    active={view === "mine"}
    data-sveltekit-noscroll
  >
    {$content.mine}
  </SegmentedItem>
  <SegmentedItem
    href="{resolve('/finances')}?view=all"
    active={view === "all"}
    data-sveltekit-noscroll
  >
    {$content.everyone}
  </SegmentedItem>
  <SegmentedItem href={resolve("/finances/payouts")} active={view === "payouts"}>
    {$content.payouts}
  </SegmentedItem>
</SegmentedControl>
