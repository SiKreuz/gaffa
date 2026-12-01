<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import Page from "@gaffa/ui/Page.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import NewGigForm from "#lib/gig/components/NewGigForm.svelte";

  let { data, form } = $props();

  const content = useIntlayer("NewGigPage");
</script>

<svelte:head>
  <title>{$content.title}</title>
</svelte:head>

<Page width="reading">
  <PageTitle class="mb-6">{$content.heading}</PageTitle>
  <Card padding="lg">
    <NewGigForm venues={data.venues} answerDays={data.answerDays} request={data.request} {form} />
  </Card>
</Page>
