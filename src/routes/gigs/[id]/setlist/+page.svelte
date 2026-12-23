<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import { ArrowLeft, Printer } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import { hasTransitions, setlistLayout } from "#lib/song/song.js";

  let { data } = $props();

  const content = useIntlayer("SetlistPage");
  const format = useFormat();

  const gig = $derived(data.gig);
  const date = $derived(format.longDate(gig.basics.date));
  const withTransitions = $derived(hasTransitions(data.setlist));
  const layout = $derived(setlistLayout(data.setlist));
</script>

{#snippet gap(notes: string[])}
  <p class="gap flex items-center gap-x-[1.5em] overflow-hidden text-muted italic">
    {#each notes as note, index (index)}<span class="truncate">{note}</span>{/each}
  </p>
{/snippet}

<svelte:head>
  <title>{$content.title({ title: gig.basics.title })}</title>
</svelte:head>

<div class="mx-auto flex max-w-[210mm] flex-col gap-4 print:max-w-none">
  <div class="flex items-center justify-between gap-3 print:hidden">
    <Link
      href={resolve("/gigs/[id]", { id: gig.id })}
      variant="quiet"
      muted
      class="inline-flex items-center gap-1 text-sm"
    >
      <ArrowLeft class="size-4" />
      {gig.basics.title}
    </Link>
    {#if data.setlist.length > 0}
      <Button variant="primary" onclick={() => print()}>
        <Printer />
        {$content.print}
      </Button>
    {/if}
  </div>

  {#if data.setlist.length === 0}
    <Card class="p-6 text-sm text-muted">
      {$content.noSetlist}
      <Link href="{resolve('/gigs/[id]', { id: gig.id })}#setlist">{$content.createSetlist}</Link>
    </Card>
  {:else}
    <article
      class="sheet flex aspect-[210/297] w-full flex-col overflow-hidden rounded-sm bg-surface text-text shadow-lg print:aspect-auto print:h-screen print:break-inside-avoid print:rounded-none print:shadow-none"
    >
      <header
        class="flex items-end justify-between gap-[4cqw] bg-linear-to-br from-accent to-brand-deep px-[6cqw] py-[4.5cqw] text-accent-contrast"
      >
        <div
          class="min-w-0 text-[9cqw] leading-[0.85] font-black tracking-tighter wrap-break-word lowercase"
        >
          {data.branding.bandName}
        </div>
        <div class="min-w-0 text-right text-[2.4cqw] leading-tight">
          <div class="truncate text-[3.2cqw] font-bold">{gig.venue?.name ?? gig.basics.title}</div>
          {#if gig.venue?.city}<div class="truncate opacity-85">{gig.venue.city}</div>{/if}
          <div class="whitespace-nowrap opacity-85">{date}</div>
        </div>
      </header>

      <div
        class="songs flex flex-1 flex-col px-[6cqw] py-[5cqw]"
        style:--count={layout.songs.length + (layout.opening.length > 0 ? 1 : 0)}
        style:--row={withTransitions ? 1.95 : 1.25}
      >
        {#if layout.opening.length > 0}{@render gap(layout.opening)}{/if}
        <ol class="flex flex-col">
          {#each layout.songs as { number, song, after } (number)}
            <li class="flex flex-col">
              <div class="flex items-baseline gap-[0.5em] leading-[1.25]">
                <span
                  class="w-[1.6em] shrink-0 text-right text-[0.55em] font-semibold text-accent tabular-nums"
                >
                  {number}
                </span>
                <span class="line-clamp-2 min-w-0 font-extrabold tracking-tight uppercase">
                  {song.title}
                </span>
              </div>
              {#if withTransitions}{@render gap(after)}{/if}
            </li>
          {/each}
        </ol>
      </div>
    </article>
  {/if}
</div>

<style>
  .sheet {
    color-scheme: light;
    container-type: size;
    print-color-adjust: exact;
  }

  .songs {
    font-size: min(4.5cqh, calc(66cqh / (var(--count) * var(--row))));
  }

  .gap {
    height: calc(0.7em / 0.42);
    font-size: 0.42em;
    padding-left: calc(1.38em / 0.42);
  }
</style>
