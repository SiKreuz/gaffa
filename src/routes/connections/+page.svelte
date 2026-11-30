<script lang="ts">
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Connections from "#lib/oauth/components/Connections.svelte";

  let { data } = $props();

  const content = useIntlayer("ConnectionsPage");
</script>

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<div class="mx-auto flex max-w-lg flex-col gap-6">
  <PageTitle>{$content.title}</PageTitle>
  <Connections connections={data.connections} mcpUrl={data.mcpUrl} />
</div>
