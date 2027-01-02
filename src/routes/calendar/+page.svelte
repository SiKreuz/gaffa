<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import Sheet from "@gaffa/ui/Sheet.svelte";
  import { Rss } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import GigCalendar from "#lib/gig/components/GigCalendar.svelte";
  import CalendarSubscription from "#lib/user/components/CalendarSubscription.svelte";

  let { data } = $props();

  const content = useIntlayer("CalendarPage");

  let subscribing = $state(false);
</script>

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <div class="flex items-center justify-between gap-4">
    <PageTitle>{$content.title}</PageTitle>
    <Button onclick={() => (subscribing = true)}><Rss /> {$content.subscribe}</Button>
  </div>

  <GigCalendar
    gigs={data.gigs}
    rehearsals={data.rehearsals}
    month={data.month}
    today={data.today}
  />
</div>

<Sheet bind:open={subscribing} title={$content.subscription} closeLabel={$content.close}>
  <p class="text-sm text-muted">{$content.intro}</p>
  {#if subscribing}
    <CalendarSubscription feedUrl={data.feedUrl} />
  {/if}
</Sheet>
