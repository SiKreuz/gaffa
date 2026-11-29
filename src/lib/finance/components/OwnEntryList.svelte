<script lang="ts">
  import { resolve } from "$app/paths";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import { Pencil } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";

  import { mayChange } from "../entryAccess";
  import type { EntryAccess } from "../entryAccess";
  import { gigPlace } from "../finance";
  import type { OwnEntry } from "../finance.types";
  import EntryMeta from "./EntryMeta.svelte";

  let {
    entries,
    label,
    access,
    userId,
    withGig = false,
    onedit,
  }: {
    entries: OwnEntry[];
    label: string;
    access: EntryAccess;
    userId: UserId | undefined;
    withGig?: boolean;
    onedit?: (entry: OwnEntry) => void;
  } = $props();

  const content = useIntlayer("OwnEntryList");
  const format = useFormat();

  const day = (isoDate: string) => format.dayMonth(new Date(`${isoDate}T12:00:00Z`));
</script>

<ul aria-label={label} class="flex flex-col divide-y divide-border">
  {#each entries as entry (entry.id)}
    <li class="flex items-center gap-3 py-2.5 text-sm">
      <span class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="truncate font-medium">{entry.note || $content.categories[entry.category]}</span
        >
        <span class="flex flex-wrap items-center gap-x-1 text-xs text-muted">
          {#if withGig}
            <Link
              variant="quiet"
              muted
              href={`${resolve("/gigs/[id]", { id: entry.gig.id })}#settlement`}
            >
              {gigPlace(entry.gig)}
            </Link>
            <span aria-hidden="true">·</span>
          {:else if entry.note}
            <span>{$content.categories[entry.category]}</span>
            <span aria-hidden="true">·</span>
          {/if}
          <span class="tabular-nums">{day(entry.date)}</span>
        </span>
        <EntryMeta {entry} mine />
      </span>
      <span class="tabular-nums">{format.amount(entry.amount)}</span>
      {#if onedit && userId !== undefined && mayChange(access, userId, entry)}
        <IconButton
          label={$content.editEntry({
            category: $content.categories[entry.category].value,
            date: day(entry.date),
          })}
          onclick={() => onedit(entry)}
        >
          <Pencil />
        </IconButton>
      {/if}
    </li>
  {/each}
</ul>
