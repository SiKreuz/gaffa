<script lang="ts">
  import { resolve } from "$app/paths";
  import { ChevronLeft, ChevronRight } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import type { GigNeighbour } from "../gig.types";

  let { previous, next }: { previous: GigNeighbour | null; next: GigNeighbour | null } = $props();

  const content = useIntlayer("GigPager");
  const format = useFormat();

  const neighbourLink =
    "relative flex min-h-9 items-center gap-1 rounded-lg border border-border px-2 text-sm font-medium whitespace-nowrap text-text hover:bg-surface-2 focus-visible:z-10 max-sm:pointer-coarse:min-h-11";
</script>

{#if previous || next}
  <nav aria-label={$content.label} class="flex shrink-0">
    {#if previous}
      <a
        href={resolve("/gigs/[id]", { id: previous.id })}
        title={$content.previous}
        class={[neighbourLink, "pr-3", next && "rounded-r-none"]}
      >
        <ChevronLeft class="size-4.5 shrink-0" />
        <span class="sr-only">{$content.previous}</span>
        <span>{format.shortDay(previous.date)}</span>
      </a>
    {/if}
    {#if next}
      <a
        href={resolve("/gigs/[id]", { id: next.id })}
        title={$content.next}
        class={[neighbourLink, "pl-3", previous && "-ml-px rounded-l-none"]}
      >
        <span class="sr-only">{$content.next}</span>
        <span>{format.shortDay(next.date)}</span>
        <ChevronRight class="size-4.5 shrink-0" />
      </a>
    {/if}
  </nav>
{/if}
