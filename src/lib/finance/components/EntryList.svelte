<script lang="ts">
  import { resolve } from "$app/paths";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { Pencil } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { mayChange } from "../entryAccess";
  import type { EntryAccess } from "../entryAccess";
  import { bookedAmount, gigPlace } from "../finance";
  import type { ScopedEntry } from "../finance.types";
  import { amountTone } from "../tone";
  import EntryMeta from "./EntryMeta.svelte";

  let {
    entries,
    label,
    access,
    userId,
    withScope = false,
    mine = true,
    onedit,
  }: {
    entries: ScopedEntry[];
    label: string;
    access: EntryAccess;
    userId: UserId | undefined;
    withScope?: boolean;
    mine?: boolean;
    onedit?: (entry: ScopedEntry) => void;
  } = $props();

  const content = useIntlayer("EntryList");
  const format = useFormat();
</script>

{#snippet scopeOf(entry: ScopedEntry)}
  {#if entry.scope.kind === "gig"}
    <Link
      variant="quiet"
      muted
      href={`${resolve("/gigs/[id]", { id: entry.scope.gig.id })}#settlement`}
    >
      {gigPlace(entry.scope.gig)}
    </Link>
  {:else if entry.scope.kind === "tour" && allowed("band")}
    <Link
      variant="quiet"
      muted
      href={`${resolve("/tours/[id]", { id: entry.scope.tour.id })}#settlement`}
    >
      {entry.scope.tour.name}
    </Link>
  {:else if entry.scope.kind === "tour"}
    <span>{entry.scope.tour.name}</span>
  {:else}
    <span>{$content.band}</span>
  {/if}
{/snippet}

<ul aria-label={label} class="flex flex-col divide-y divide-border">
  {#each entries as entry (entry.id)}
    {@const amount = bookedAmount(entry)}
    <li class="flex items-center gap-3 py-2.5 text-sm">
      <span class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="truncate font-medium">{entry.note || $content.categories[entry.category]}</span
        >
        <MetaLine class="text-xs text-muted">
          {#if withScope}
            <MetaItem>{@render scopeOf(entry)}</MetaItem>
          {:else if entry.note}
            <MetaItem>{$content.categories[entry.category]}</MetaItem>
          {/if}
          <MetaItem class="tabular-nums">{format.dayMonthOf(entry.date)}</MetaItem>
        </MetaLine>
        <EntryMeta {entry} {mine} />
      </span>
      <span class={["tabular-nums", !mine && amountTone(amount)]}>
        {mine ? format.amount(entry.amount) : format.signedAmount(amount)}
      </span>
      {#if onedit && userId !== undefined && mayChange(access, userId, entry)}
        <IconButton
          label={$content.editEntry({
            category: $content.categories[entry.category].value,
            date: format.dayMonthOf(entry.date),
          })}
          onclick={() => onedit(entry)}
        >
          <Pencil />
        </IconButton>
      {/if}
    </li>
  {/each}
</ul>
