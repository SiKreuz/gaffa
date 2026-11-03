<script lang="ts">
  import { resolve } from "$app/paths";
  import Link from "@gigorga/ui/Link.svelte";
  import PageTitle from "@gigorga/ui/PageTitle.svelte";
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
  <Link
    href="{resolve('/')}?view=calendar"
    variant="quiet"
    muted
    class="flex items-center gap-1 self-start text-sm"
  >
    <ChevronLeft class="size-4" aria-hidden="true" />
    {$content.back}
  </Link>
  <div class="flex flex-col gap-1">
    <PageTitle>{$content.title}</PageTitle>
    <p class="text-muted">{$content.intro}</p>
  </div>
  <CalendarSubscription feedUrl={data.feedUrl} />
</div>
