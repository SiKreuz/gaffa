<script lang="ts">
  import Page from "@gaffa/ui/Page.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Connections from "#lib/oauth/components/Connections.svelte";

  let { data } = $props();

  const content = useIntlayer("ConnectionsPage");
</script>

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<Page width="reading">
  <PageTitle>{$content.title}</PageTitle>
  <Connections connections={data.connections} mcpUrl={data.mcpUrl} />
</Page>
