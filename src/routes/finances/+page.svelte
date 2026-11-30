<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import MyFinances from "#lib/finance/components/MyFinances.svelte";
  import SettlementOverview from "#lib/finance/components/SettlementOverview.svelte";

  let { data, form } = $props();

  const content = useIntlayer("FinancesPage");
</script>

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <MyFinances
    entries={data.entries}
    everyone={data.everyone}
    view={data.view}
    gigs={data.gigs}
    latestGig={data.latestGig}
    tours={data.tours}
    people={data.people}
    userId={data.user?.id}
    {form}
  />
  {#if data.year && data.openPayouts}
    <div class="mx-auto w-full max-w-2xl">
      <SettlementOverview
        books={data.year.books}
        previous={data.year.previous}
        next={data.year.next}
        today={data.today}
        openPayouts={data.openPayouts}
      />
    </div>
  {/if}
</div>
