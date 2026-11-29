<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import MyFinances from "#lib/finance/components/MyFinances.svelte";

  let { data, form } = $props();

  const content = useIntlayer("FinancesPage");
</script>

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<MyFinances
  entries={data.entries}
  everyone={data.everyone}
  view={data.view}
  gigs={data.gigs}
  tours={data.tours}
  people={data.people}
  userId={data.user?.id}
  {form}
/>
