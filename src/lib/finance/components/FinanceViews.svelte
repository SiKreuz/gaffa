<script lang="ts">
  import { resolve } from "$app/paths";
  import NavTab from "@gaffa/ui/NavTab.svelte";
  import NavTabs from "@gaffa/ui/NavTabs.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { FinanceView } from "../finance";

  let { view }: { view: FinanceView | "payouts" } = $props();

  const content = useIntlayer("FinanceViews");
</script>

<NavTabs label={$content.views}>
  <NavTab href={resolve("/finances")} active={view === "mine"} data-sveltekit-noscroll>
    {$content.mine}
  </NavTab>
  <NavTab href="{resolve('/finances')}?view=all" active={view === "all"} data-sveltekit-noscroll>
    {$content.everyone}
  </NavTab>
  <NavTab
    href="{resolve('/finances')}?view=settlements"
    active={view === "settlements"}
    data-sveltekit-noscroll
  >
    {$content.settlements}
  </NavTab>
  <NavTab href={resolve("/finances/payouts")} active={view === "payouts"}>
    {$content.payouts}
  </NavTab>
</NavTabs>
