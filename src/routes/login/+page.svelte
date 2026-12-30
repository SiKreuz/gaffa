<script lang="ts">
  import { page } from "$app/state";
  import Button from "@gaffa/ui/Button.svelte";
  import Mark from "@gaffa/ui/Mark.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { KeyRound } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import LanguageToggle from "#lib/i18n/components/LanguageToggle.svelte";

  let { data } = $props();

  const content = useIntlayer("LoginPage");

  const action = $derived(`?/login${page.url.search.replace("?", "&")}`);
</script>

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<div class="flex justify-end">
  <LanguageToggle compact />
</div>

<div class="mx-auto flex max-w-sm flex-col items-center py-16 text-center">
  <Mark size="lg" tile class="mb-6" />
  <PageTitle>{$content.welcome}</PageTitle>
  <p class="mt-1 font-medium text-accent">{$content.tagline}</p>
  <p class="mt-4 text-sm text-muted">{$content.intro({ band: data.branding.bandName })}</p>
  {#if data.failure}
    <Message tone="danger" class="mt-4">{$content.failure[data.failure]}</Message>
  {/if}
  <form method="POST" {action} class="mt-8 w-full">
    <Button type="submit" variant="primary" class="w-full">
      <KeyRound />
      {$content.signIn}
    </Button>
  </form>
</div>
