<script lang="ts">
  import Page from "@gaffa/ui/Page.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SongTable from "#lib/song/components/SongTable.svelte";

  let { data, form } = $props();

  const content = useIntlayer("SongsPage");
</script>

<svelte:head>
  <title>{$content.songs} · Gaffa</title>
</svelte:head>

<Page width="reading">
  <PageTitle>{$content.songs}</PageTitle>
  <SongTable songs={data.songs} {form} />
</Page>
