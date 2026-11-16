<script lang="ts">
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SongTable from "#lib/song/components/SongTable.svelte";

  let { data, form } = $props();

  const content = useIntlayer("SongsPage");
</script>

<svelte:head>
  <title>{$content.songs} · Gaffa</title>
</svelte:head>

<div class="mx-auto flex max-w-3xl flex-col gap-6">
  <PageTitle>{$content.songs}</PageTitle>
  <SongTable songs={data.songs} {form} />
</div>
