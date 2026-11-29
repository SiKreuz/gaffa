<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import BandGigPage from "./BandGigPage.svelte";
  import CrewGigPage from "./CrewGigPage.svelte";

  let { data, form } = $props();

  const content = useIntlayer("GigPage");
</script>

<svelte:head>
  <title>{$content.title({ title: data.gig.basics.title })}</title>
</svelte:head>

{#if data.view === "crew"}
  <CrewGigPage {data} {form} />
{:else}
  <BandGigPage {data} {form} />
{/if}
