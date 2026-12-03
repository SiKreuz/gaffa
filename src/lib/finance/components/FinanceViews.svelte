<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import NavTab from "@gaffa/ui/NavTab.svelte";
  import NavTabs from "@gaffa/ui/NavTabs.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { allowed } from "#lib/user/access.svelte.js";

  import type { FinanceView } from "../finance";

  let { view, todoOpen = null }: { view: FinanceView | "payouts"; todoOpen?: number | null } =
    $props();

  const content = useIntlayer("FinanceViews");
</script>

<NavTabs label={$content.views}>
  {#if allowed("finance")}
    <NavTab
      href="{resolve('/finances')}?view=todo"
      active={view === "todo"}
      data-sveltekit-noscroll
    >
      {$content.todo}
      {#if todoOpen !== null && todoOpen > 0}
        <Badge variant="solid" size="sm" tone="accent" class="ml-1.5">{todoOpen}</Badge>
      {/if}
    </NavTab>
  {/if}
  <NavTab href="{resolve('/finances')}?view=mine" active={view === "mine"} data-sveltekit-noscroll>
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
