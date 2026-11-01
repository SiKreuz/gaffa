<script lang="ts">
  import { resolve } from "$app/paths";
  import { ChevronLeft } from "@lucide/svelte";

  import CalendarSubscription from "#lib/user/components/CalendarSubscription.svelte";

  let { data } = $props();
</script>

<svelte:head>
  <title>Kalender-Abo · GigOrga</title>
</svelte:head>

<div class="mx-auto flex max-w-2xl flex-col gap-6">
  <a
    href="{resolve('/')}?view=calendar"
    class="flex items-center gap-1 self-start text-sm text-muted hover:text-text"
  >
    <ChevronLeft class="size-4" aria-hidden="true" /> Gigs
  </a>
  <div class="flex flex-col gap-1">
    <h1 class="text-3xl font-bold tracking-tight">Kalender-Abo</h1>
    <p class="text-muted">
      Deine Gigs automatisch in deinem Kalender – mit Venue, Adresse und Zeitplan. Enthält nur Gigs,
      für die du zugesagt hast. Änderungen kommen beim nächsten Abgleich an.
    </p>
  </div>
  <CalendarSubscription feedUrl={data.feedUrl} />
</div>
