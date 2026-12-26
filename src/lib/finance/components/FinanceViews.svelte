<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import NavTab from "@gaffa/ui/NavTab.svelte";
  import NavTabs from "@gaffa/ui/NavTabs.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { allowed } from "#lib/user/access.svelte.js";

  import type { FinanceView } from "../finance";

  let { view, todoOpen = null }: { view: FinanceView; todoOpen?: number | null } = $props();

  const content = useIntlayer("FinanceViews");
</script>

{#snippet label(long: string, short: string)}
  <span class="sm:hidden">{short}</span><span class="hidden sm:inline">{long}</span>
{/snippet}

<NavTabs label={$content.views}>
  {#if allowed("finance")}
    <NavTab
      href="{resolve('/finances')}?view=todo"
      active={view === "todo"}
      data-sveltekit-reset="false"
    >
      {$content.todo}
      {#if todoOpen !== null && todoOpen > 0}
        <Badge variant="solid" size="sm" tone="accent" class="ml-1.5">{todoOpen}</Badge>
      {/if}
    </NavTab>
  {/if}
  <NavTab
    href="{resolve('/finances')}?view=mine"
    active={view === "mine"}
    data-sveltekit-reset="false"
  >
    {@render label($content.mine.value, $content.mineShort.value)}
  </NavTab>
  <NavTab
    href="{resolve('/finances')}?view=shares"
    active={view === "shares"}
    data-sveltekit-reset="false"
  >
    {@render label($content.shares.value, $content.sharesShort.value)}
  </NavTab>
  {#if allowed("band")}
    <NavTab
      href="{resolve('/finances')}?view=settlements"
      active={view === "settlements"}
      data-sveltekit-reset="false"
    >
      {$content.settlements}
    </NavTab>
  {/if}
</NavTabs>
