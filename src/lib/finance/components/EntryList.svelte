<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import type { ColumnSize } from "@gaffa/ui/columnList.js";
  import ColumnList from "@gaffa/ui/ColumnList.svelte";
  import ColumnListRow from "@gaffa/ui/ColumnListRow.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import { Pencil } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import type { GigId, UserId } from "#lib/ids.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { lockedByChecks, mayChange } from "../entryAccess";
  import type { EntryAccess } from "../entryAccess";
  import { bookedAmount, gigPlace } from "../finance";
  import type { OwnEntry } from "../finance.types";
  import { lacksReceipt } from "../myExpenses";
  import { amountTone } from "../tone";
  import EntryMeta from "./EntryMeta.svelte";

  let {
    entries,
    label,
    access,
    userId,
    withScope = false,
    mine = true,
    opens = () => true,
    onedit,
  }: {
    entries: OwnEntry[];
    label: string;
    access: EntryAccess;
    userId: UserId | undefined;
    withScope?: boolean;
    mine?: boolean;
    opens?: (gigId: GigId) => boolean;
    onedit?: (entry: OwnEntry) => void;
  } = $props();

  const content = useIntlayer("EntryList");
  const format = useFormat();

  const columns: ColumnSize[] = ["fit", "fill", { fit: "18.75rem" }, { fit: "17.5rem" }, "fit"];
</script>

{#snippet scopeOf(entry: OwnEntry)}
  {#if entry.scope.kind === "gig" && opens(entry.scope.gig.id)}
    <Link
      variant="quiet"
      muted
      href={`${resolve("/gigs/[id]", { id: entry.scope.gig.id })}#settlement`}
    >
      {gigPlace(entry.scope.gig)}
    </Link>
  {:else if entry.scope.kind === "gig"}
    <span>{gigPlace(entry.scope.gig)}</span>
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

<ColumnList {columns} {label}>
  {#each entries as entry (entry.id)}
    {const amount = $derived(bookedAmount(entry))}
    <ColumnListRow
      as="li"
      class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 border-t border-border py-2.5 text-sm first:border-t-0"
    >
      <span
        class="col-start-2 row-start-2 text-right text-xs text-muted tabular-nums lg:col-auto lg:row-auto lg:text-left lg:text-sm"
      >
        {format.dayMonthOf(entry.date)}
      </span>
      <span
        class={[
          "col-start-1 row-start-1 flex min-w-0 items-center gap-1 lg:col-auto lg:row-auto",
          onedit && "min-h-9 pointer-coarse:min-h-11",
        ]}
      >
        <span class="truncate font-medium" title={entry.note || undefined}>
          {entry.note || $content.categories[entry.category]}
        </span>
        {#if mine && userId !== undefined && lacksReceipt(entry, userId)}
          <Badge size="sm" tone="warning" class="shrink-0">{$content.missingReceipt}</Badge>
        {/if}
        {#if onedit && userId !== undefined && !entry.booksLocked && mayChange(access, userId, entry)}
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
      </span>
      <span
        class="col-start-1 row-start-2 min-w-0 truncate text-xs text-muted lg:col-auto lg:row-auto lg:text-sm"
      >
        {#if withScope}
          {@render scopeOf(entry)}
        {:else if entry.note}
          {$content.categories[entry.category]}
        {/if}
      </span>
      <span class="col-span-2 row-start-3 min-w-0 lg:col-auto lg:row-auto">
        <EntryMeta
          {entry}
          {mine}
          locked={userId !== undefined && lockedByChecks(access, userId, entry)}
        />
      </span>
      <span
        class={[
          "col-start-2 row-start-1 text-right tabular-nums lg:col-auto lg:row-auto",
          !mine && amountTone(amount),
        ]}
      >
        {mine ? format.amount(entry.amount) : format.signedAmount(amount)}
      </span>
    </ColumnListRow>
  {/each}
</ColumnList>
