<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import Payouts from "#lib/finance/components/Payouts.svelte";

  let { data, form } = $props();

  const content = useIntlayer("PayoutsPage");
</script>

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<Payouts payouts={data.payouts} allPaid={data.allPaid} errors={form?.errors} />
