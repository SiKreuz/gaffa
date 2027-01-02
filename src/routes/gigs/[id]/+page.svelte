<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import BandGigPage from "./BandGigPage.svelte";
  import CrewGigPage from "./CrewGigPage.svelte";
  import CrewOfferPage from "./CrewOfferPage.svelte";

  let { data, form } = $props();

  const content = useIntlayer("GigPage");
  const title = $derived(data.view === "offer" ? data.offer.title : data.gig.basics.title);
</script>

<svelte:head>
  <title>{$content.title({ title })}</title>
</svelte:head>

{#if data.view === "crew"}
  <CrewGigPage {data} {form} />
{:else if data.view === "offer"}
  <CrewOfferPage offer={data.offer} />
{:else}
  <BandGigPage {data} {form} />
{/if}
