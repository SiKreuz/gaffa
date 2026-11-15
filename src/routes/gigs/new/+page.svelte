<script lang="ts">
  import Card from "@gigorga/ui/Card.svelte";
  import PageTitle from "@gigorga/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import NewGigForm from "#lib/gig/components/NewGigForm.svelte";

  let { data, form } = $props();

  const content = useIntlayer("NewGigPage");
</script>

<svelte:head>
  <title>{$content.title}</title>
</svelte:head>

<div class="mx-auto max-w-lg">
  <PageTitle class="mb-6">{$content.heading}</PageTitle>
  <Card padding="lg">
    <NewGigForm venues={data.venues} answerDays={data.answerDays} request={data.request} {form} />
  </Card>
</div>
