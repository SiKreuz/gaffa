<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gigorga/ui/Button.svelte";
  import Card from "@gigorga/ui/Card.svelte";
  import Link from "@gigorga/ui/Link.svelte";
  import { ArrowLeft, Printer } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  let { data } = $props();

  const content = useIntlayer("SetlistPage");
  const format = useFormat();

  const gig = $derived(data.gig);
  const date = $derived(format.longDate(gig.basics.date));
</script>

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
      style:--count={data.setlist.length}
    >
      <header
        class="flex items-end justify-between gap-[4cqw] bg-linear-to-br from-accent to-brand-deep px-[6cqw] py-[4.5cqw] text-accent-contrast"
      >
        <div class="text-[9cqw] leading-[0.85] font-black tracking-tighter lowercase">
          myband
        </div>
        <div class="min-w-0 text-right text-[2.4cqw] leading-tight">
          <div class="truncate text-[3.2cqw] font-bold">{gig.venue?.name ?? gig.basics.title}</div>
          {#if gig.venue?.city}<div class="truncate opacity-85">{gig.venue.city}</div>{/if}
          <div class="whitespace-nowrap opacity-85">{date}</div>
        </div>
      </header>

      <ol class="songs flex flex-1 flex-col px-[6cqw] py-[5cqw]">
        {#each data.setlist as entry, index (index)}
          <li class="flex items-baseline gap-[0.5em] leading-[1.25]">
            <span
              class="w-[1.6em] shrink-0 text-right text-[0.55em] font-semibold text-accent tabular-nums"
            >
              {index + 1}
            </span>
            <span class="truncate font-extrabold tracking-tight uppercase">{entry.title}</span>
          </li>
        {/each}
      </ol>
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
    font-size: min(4.5cqh, calc(66cqh / (var(--count) * 1.25)));
  }
</style>
