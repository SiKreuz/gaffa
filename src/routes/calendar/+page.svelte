<script lang="ts">
  import { resolve } from "$app/paths";
  import { ChevronLeft } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import CalendarSubscription from "#lib/user/components/CalendarSubscription.svelte";

  let { data } = $props();

  const content = useIntlayer("CalendarPage");
</script>

<svelte:head>
  <title>{$content.title} · GigOrga</title>
</svelte:head>

<div class="mx-auto flex max-w-2xl flex-col gap-6">
  <a
    href="{resolve('/')}?view=calendar"
    class="flex items-center gap-1 self-start text-sm text-muted hover:text-text"
  >
    <ChevronLeft class="size-4" aria-hidden="true" />
    {$content.back}
  </a>
  <div class="flex flex-col gap-1">
    <h1 class="text-3xl font-bold tracking-tight">{$content.title}</h1>
    <p class="text-muted">{$content.intro}</p>
  </div>
  <CalendarSubscription feedUrl={data.feedUrl} />
</div>
