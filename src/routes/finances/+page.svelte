<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import MyFinances from "#lib/finance/components/MyFinances.svelte";
  import MyShares from "#lib/finance/components/MyShares.svelte";
  import SettlementOverview from "#lib/finance/components/SettlementOverview.svelte";
  import TodoList from "#lib/finance/components/TodoList.svelte";

  let { data, form } = $props();

  const content = useIntlayer("FinancesPage");
</script>

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <MyFinances
    entries={data.entries}
    todoOpen={data.todo?.open ?? null}
    view={data.view}
    gigs={data.gigs}
    suggested={data.suggested}
    tours={data.tours}
    people={data.people}
    userId={data.user?.id}
    {form}
  />
  {#if data.shares && data.user}
    <MyShares
      shares={data.shares.shares}
      invoices={data.shares.invoices}
      open={data.shares.open}
      userId={data.user.id}
      {form}
    />
  {/if}
  {#if data.view === "todo" && data.todo}
    <TodoList
      entries={data.todo.entries}
      invoices={data.todo.invoices}
      uninvoiced={data.todo.uninvoiced}
      filter={data.todo.filter}
      {form}
    />
  {/if}
  {#if data.year && data.openPayouts}
    <SettlementOverview
      books={data.year.books}
      previous={data.year.previous}
      next={data.year.next}
      today={data.today}
      openPayouts={data.openPayouts}
    />
  {/if}
</div>
