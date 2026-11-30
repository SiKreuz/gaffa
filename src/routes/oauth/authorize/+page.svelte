<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { failureMessage } from "#lib/forms.js";
  import ConsentCard from "#lib/oauth/components/ConsentCard.svelte";

  let { data, form } = $props();

  const content = useIntlayer("AuthorizePage");

  const location = $derived(form && "location" in form ? form.location : null);
</script>

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

{#if data.consent === null}
  <Card as="section" padding="md" class="mx-auto flex max-w-md flex-col gap-2">
    <h1 class="text-lg font-semibold">{$content.title}</h1>
    <p class="text-sm text-muted">{$content.unknownApp}</p>
  </Card>
{:else}
  <ConsentCard
    consent={data.consent}
    userName={data.userName}
    {location}
    error={failureMessage(form)}
  />
{/if}
