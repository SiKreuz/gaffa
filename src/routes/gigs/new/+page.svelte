<script lang="ts">
  import { resolve } from "$app/paths";
  import Page from "@gaffa/ui/Page.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import NewGigForm from "#lib/gig/components/NewGigForm.svelte";
  import { newGigHome } from "#lib/gig/newGig.js";

  let { data, form } = $props();

  const content = useIntlayer("NewGigPage");
</script>

<svelte:head>
  <title>{$content.title}</title>
</svelte:head>

<Page>
  <PageTitle>{$content.heading}</PageTitle>
  <NewGigForm
    choices={data.choices}
    stage={data.stage}
    to={data.to}
    cancelHref={resolve(newGigHome(data.stage))}
    {form}
  />
</Page>
