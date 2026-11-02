<script lang="ts">
  import { page } from "$app/state";
  import { AudioLines, KeyRound } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import LanguageToggle from "#lib/i18n/components/LanguageToggle.svelte";

  let { data } = $props();

  const content = useIntlayer("LoginPage");

  const action = $derived(`?/login${page.url.search.replace("?", "&")}`);
</script>

<svelte:head>
  <title>{$content.title} · GigOrga</title>
</svelte:head>

<div class="flex justify-end">
  <LanguageToggle compact />
</div>

<div class="mx-auto flex max-w-sm flex-col items-center py-16 text-center">
  <span
    class="mb-6 flex size-12 items-center justify-center rounded-xl bg-accent text-accent-contrast"
  >
    <AudioLines class="size-6" />
  </span>
  <h1 class="text-xl font-semibold tracking-tight">{$content.welcome}</h1>
  <p class="mt-2 text-sm text-muted">{$content.intro}</p>
  {#if data.failed}
    <p class="mt-4 text-sm text-danger">{$content.failed}</p>
  {/if}
  <form method="POST" {action} class="mt-8 w-full">
    <button type="submit" class="btn w-full btn-primary">
      <KeyRound class="size-4" />
      {$content.signIn}
    </button>
  </form>
</div>
