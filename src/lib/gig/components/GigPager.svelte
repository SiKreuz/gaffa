<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import { ChevronLeft, ChevronRight } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import type { GigNeighbour } from "../gig.types";

  let { previous, next }: { previous: GigNeighbour | null; next: GigNeighbour | null } = $props();

  const content = useIntlayer("GigPager");
  const format = useFormat();

  const neighbourLink =
    "relative flex min-h-11 min-w-0 items-center gap-1 rounded-lg focus-visible:z-10 text-sm text-text hover:bg-surface-2 sm:min-h-9 sm:border sm:border-border sm:px-2";
</script>

<nav
  aria-label={$content.label}
  class={[
    "grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:flex sm:w-auto sm:shrink-0 sm:gap-0",
    previous === null && next === null && "sm:hidden",
  ]}
>
  {#if previous}
    <a
      href={resolve("/gigs/[id]", { id: previous.id })}
      title={$content.previous}
      class={[neighbourLink, "justify-self-start sm:pr-3", next && "sm:rounded-r-none"]}
    >
      <ChevronLeft class="size-4.5 shrink-0" />
      <span class="flex min-w-0 flex-col leading-tight">
        <span class="text-xs text-muted sm:sr-only">{$content.previous}</span>
        <span class="font-medium whitespace-nowrap">{format.shortDay(previous.date)}</span>
      </span>
    </a>
  {:else}
    <span class="sm:hidden"></span>
  {/if}
  <Button href={resolve("/")} variant="subtle" size="sm" class="sm:hidden">
    {$content.allGigs}
  </Button>
  {#if next}
    <a
      href={resolve("/gigs/[id]", { id: next.id })}
      title={$content.next}
      class={[
        neighbourLink,
        "justify-self-end text-right sm:pl-3 sm:text-left",
        previous && "sm:-ml-px sm:rounded-l-none",
      ]}
    >
      <span class="flex min-w-0 flex-col leading-tight">
        <span class="text-xs text-muted sm:sr-only">{$content.next}</span>
        <span class="font-medium whitespace-nowrap">{format.shortDay(next.date)}</span>
      </span>
      <ChevronRight class="size-4.5 shrink-0" />
    </a>
  {/if}
</nav>
