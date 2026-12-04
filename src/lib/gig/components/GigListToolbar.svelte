<script lang="ts">
  import { resolve } from "$app/paths";
  import Input from "@gaffa/ui/Input.svelte";
  import Kbd from "@gaffa/ui/Kbd.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { GigStatus } from "#lib/enums.js";

  import { gigListSearch } from "../listQuery";
  import type { GigListQuery } from "../listQuery";
  import StatusFilter from "./StatusFilter.svelte";

  let {
    query,
    counts,
    tabs,
    years,
    height = $bindable(0),
    onsearch,
  }: {
    query: GigListQuery;
    counts: Record<GigStatus, number>;
    tabs: { upcoming: number; past: number };
    years: string[];
    height?: number;
    onsearch: (search: string) => void;
  } = $props();

  const content = useIntlayer("GigListToolbar");

  let searchField: HTMLInputElement | undefined = $state();

  function typingIn(target: EventTarget | null): boolean {
    return (
      target instanceof HTMLElement &&
      (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
    );
  }

  function focusSearch(event: KeyboardEvent) {
    if (event.key !== "/" || event.isComposing || event.defaultPrevented) {
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }
    if (typingIn(event.target)) {
      return;
    }
    event.preventDefault();
    searchField?.focus();
  }
</script>

{#snippet tab(past: boolean, label: string, count: number)}
  <SegmentedItem
    href="{resolve('/')}{gigListSearch({ ...query, past })}"
    active={query.past === past}
    data-sveltekit-reset="false"
    class="gap-2"
  >
    {label}
    <span class="font-normal text-muted">{count}</span>
  </SegmentedItem>
{/snippet}

<svelte:window onkeydown={focusSearch} />

<div
  data-toolbar
  bind:offsetHeight={height}
  class="sticky top-0 z-20 -mx-4 flex flex-col gap-3 border-b border-border bg-bg/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10"
>
  <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
    <div class="relative w-full sm:max-w-sm sm:flex-1">
      <Input
        type="search"
        bind:ref={searchField}
        value={query.q}
        oninput={(event: Event & { currentTarget: HTMLInputElement }) =>
          onsearch(event.currentTarget.value)}
        aria-label={$content.search}
        placeholder={$content.searchPlaceholder}
        class="w-full pr-9"
      />
      {#if query.q === ""}
        <Kbd class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">/</Kbd>
      {/if}
    </div>
    <SegmentedControl as="nav" label={$content.timeframe} class="w-full sm:w-max">
      {@render tab(false, $content.upcoming.value, tabs.upcoming)}
      {@render tab(true, $content.past.value, tabs.past)}
    </SegmentedControl>
    {#if query.past && years.length > 1}
      <nav
        aria-label={$content.jumpTo}
        class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted"
      >
        <span aria-hidden="true">{$content.jumpTo}</span>
        {#each years as year (year)}
          <Link href="#year-{year}" variant="accent">{year}</Link>
        {/each}
      </nav>
    {/if}
  </div>
  <StatusFilter {query} {counts} />
</div>
