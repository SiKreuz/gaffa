<script lang="ts">
  import { enhance } from "$app/forms";
  import { CalendarPlus, Copy } from "@lucide/svelte";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import OutboundLink from "#lib/components/OutboundLink.svelte";
  import { webcalUrl } from "#lib/gig/calendar.js";

  let { feedUrl }: { feedUrl: string | null } = $props();

  let copyStatus = $state("");
  let input = $state<HTMLInputElement>();

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      copyStatus = "Link kopiert";
    } catch {
      input?.select();
      copyStatus = "Kopieren nicht möglich – Link ist markiert";
    }
  }
</script>

{#if feedUrl === null}
  <section class="flex flex-col items-center gap-3 card px-6 py-12 text-center">
    <span
      class="flex size-12 items-center justify-center rounded-full bg-accent-soft text-accent"
      aria-hidden="true"
    >
      <CalendarPlus class="size-5" />
    </span>
    <h2 class="font-semibold">Noch kein Abo-Link</h2>
    <p class="max-w-sm text-sm text-muted">
      Erstelle deinen persönlichen Link und füge ihn in Google oder Apple Kalender ein.
    </p>
    <form method="POST" action="?/token" use:enhance>
      <button type="submit" class="btn btn-primary">Abo-Link erstellen</button>
    </form>
  </section>
{:else}
  <section class="flex flex-col gap-4 card p-4 sm:p-5">
    <div class="flex flex-col gap-1">
      <label for="feed-url" class="font-semibold">Dein persönlicher Abo-Link</label>
      <p class="text-sm text-muted">Wer diesen Link hat, sieht alle Gigs. Gib ihn nicht weiter.</p>
    </div>
    <div class="flex gap-2">
      <input
        bind:this={input}
        id="feed-url"
        class="input min-w-0 font-mono text-xs"
        readonly
        value={feedUrl}
        onfocus={(event) => event.currentTarget.select()}
      />
      <button type="button" class="btn btn-primary" onclick={() => copy(feedUrl)}>
        <Copy class="size-4" aria-hidden="true" /> Kopieren
      </button>
    </div>
    <p role="status" class="text-sm text-muted empty:hidden">{copyStatus}</p>
    <OutboundLink href={webcalUrl(feedUrl)} class="btn self-start btn-ghost">
      Direkt in Kalender-App öffnen
    </OutboundLink>
  </section>

  <div class="grid gap-4 sm:grid-cols-2">
    <section class="flex flex-col gap-2 card p-4 sm:p-5">
      <h2 class="font-semibold">iPhone und Mac</h2>
      <ol class="list-decimal pl-5 text-sm text-muted">
        <li>„Direkt in Kalender-App öffnen“ tippen.</li>
        <li>Abonnieren bestätigen.</li>
        <li>Unter „Automatisch aktualisieren“ am besten „Jede Stunde“ wählen.</li>
      </ol>
    </section>
    <section class="flex flex-col gap-2 card p-4 sm:p-5">
      <h2 class="font-semibold">Google Kalender</h2>
      <ol class="list-decimal pl-5 text-sm text-muted">
        <li>Link kopieren.</li>
        <li>Im Browser: Weitere Kalender → „Per URL“.</li>
        <li>Link einfügen. Google gleicht nur alle paar Stunden ab.</li>
      </ol>
    </section>
  </div>

  <section
    class="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between"
  >
    <div class="flex flex-col gap-1">
      <h2 class="font-semibold">Link zurücksetzen</h2>
      <p class="text-sm text-muted">
        Erstellt einen neuen Link. Der alte funktioniert danach nicht mehr – auch nicht in bereits
        eingerichteten Kalendern.
      </p>
    </div>
    <form method="POST" action="?/token" use:enhance>
      <ConfirmButton
        label="Neuen Link erstellen"
        message="Neuen Abo-Link erstellen? Der alte Link funktioniert danach nicht mehr, auch nicht in bereits eingerichteten Kalendern."
      />
    </form>
  </section>
{/if}
