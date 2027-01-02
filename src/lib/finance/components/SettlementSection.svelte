<script lang="ts">
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { Pencil, Scale } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import type { FrozenEstimate, SupportAct } from "#lib/gig/gig.types.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";
  import type { Settings } from "#lib/settings/settings.types.js";
  import type { Tour } from "#lib/tour/tour.types.js";
  import { allowed, currentRoles } from "#lib/user/access.svelte.js";

  import { entryAccess, lockedByChecks, mayChange } from "../entryAccess";
  import {
    bookedAmount,
    estimateDrafts,
    receiptDraft,
    settlementComparison,
    settlementPlan,
  } from "../finance";
  import type { Expected, OpenEntry } from "../finance";
  import type { LedgerEntry, Settlement } from "../finance.types";
  import type { PlayedGig } from "../split";
  import { amountTone } from "../tone";
  import ComparisonTable from "./ComparisonTable.svelte";
  import EntryActions from "./EntryActions.svelte";
  import EntryForm from "./EntryForm.svelte";
  import EntryMeta from "./EntryMeta.svelte";
  import SettlementAdjustments from "./SettlementAdjustments.svelte";
  import SplitPanel from "./SplitPanel.svelte";

  type Person = NonNullable<LedgerEntry["heldBy"]>;

  let {
    entries,
    expected,
    lineup,
    planned,
    date,
    people,
    userId,
    errors,
    members,
    played,
    settings,
    settlement,
    tour,
    over,
    locked,
    bookedCleared = false,
    editing = $bindable(false),
  }: {
    entries: LedgerEntry[];
    expected: Expected;
    lineup: Pick<SupportAct, "name" | "fee">[];
    planned: FrozenEstimate | null;
    date: string;
    people: Person[];
    userId: UserId | undefined;
    errors: Record<string, string>;
    members: Person[];
    played: PlayedGig;
    settings: Pick<Settings, "bandCutPercent" | "engineerMinimum" | "engineerBeforeCut">;
    settlement: Settlement | null;
    tour: Tour | null;
    over: boolean;
    locked: boolean;
    bookedCleared?: boolean;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("SettlementSection");
  const format = useFormat();
  const listId = $props.id();

  const access = $derived(entryAccess(currentRoles()));
  const books = $derived(access === "all");
  const plan = $derived(settlementPlan(expected, tour !== null));
  const comparison = $derived(settlementComparison(plan, entries));
  const drafts = $derived(estimateDrafts(plan, date, lineup));
  const result = $derived(comparison.result);
  const me = $derived(people.find((person) => person.id === userId) ?? null);
  const engineers = $derived(
    played.engineers.flatMap(({ id, share }) => {
      const engineer = people.find((person) => person.id === id);
      return engineer ? [{ id, name: engineer.name, share }] : [];
    }),
  );

  let open = $state<OpenEntry | null>(null);

  function start(entry: OpenEntry) {
    open = entry;
    editing = true;
  }

  const blank = (): OpenEntry => ({
    id: null,
    direction: "income",
    category: "fee",
    amount: null,
    date,
    note: "",
    heldBy: null,
    payLater: false,
    receipt: null,
  });

  const ownReceipt = () =>
    receiptDraft(date, userId === undefined ? null : { id: userId, name: me?.name ?? "" });
</script>

{#snippet addActions()}
  {#if !locked}
    <EntryActions {books} blank={blank()} receipt={ownReceipt()} {drafts} onstart={start} />
  {/if}
{/snippet}

{#snippet entryList(editable: boolean)}
  <div class="flex flex-col gap-1">
    <h3 id={listId} class="text-xs font-semibold tracking-wide text-muted uppercase">
      {$content.entries}
    </h3>
    <ul aria-labelledby={listId} class="flex flex-col divide-y divide-border">
      {#each entries as entry (entry.id)}
        {const amount = $derived(bookedAmount(entry))}
        <li class="flex items-center gap-3 py-2 text-sm">
          <span class="w-12 shrink-0 self-start text-muted tabular-nums">
            {format.dayMonthOf(entry.date)}
          </span>
          <span class="flex min-w-0 flex-1 flex-col gap-1">
            <span class="flex min-w-0 flex-col">
              <span class="font-medium">{$content.categories[entry.category]}</span>
              {#if entry.note}<span class="truncate text-muted">{entry.note}</span>{/if}
            </span>
            <EntryMeta
              {entry}
              locked={userId !== undefined && lockedByChecks(access, userId, entry)}
            />
          </span>
          <span class={["tabular-nums", amountTone(amount)]}>{format.signedAmount(amount)}</span>
          {#if editable && !locked && userId !== undefined && mayChange(access, userId, entry)}
            <IconButton
              label={$content.editEntry({
                category: $content.categories[entry.category].value,
                date: format.dayMonthOf(entry.date),
              })}
              onclick={() => start(entry)}
            >
              <Pencil />
            </IconButton>
          {/if}
        </li>
      {/each}
    </ul>
  </div>
{/snippet}

{#snippet bookedClearedNotice()}
  {#if bookedCleared}
    <Message tone="warning">{$content.bookedCleared}</Message>
  {/if}
{/snippet}

<Section
  id="settlement"
  title={$content.title}
  icon={Scale}
  editable={!locked && allowed("finance")}
  bind:editing
>
  {#snippet summary()}
    <div class="flex flex-col gap-5">
      {@render bookedClearedNotice()}
      {#if entries.length === 0}
        <p class="flex flex-wrap gap-x-3 text-sm text-muted">
          <span>{$content.noEntries}</span>
          {#if result.expected !== null}
            <span>{$content.planned({ amount: format.amount(result.expected) })}</span>
          {/if}
        </p>
      {:else}
        <div class="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div class="text-xs text-muted">{$content.result}</div>
            <div class={["text-xl font-semibold tabular-nums", amountTone(result.actual)]}>
              {format.amount(result.actual)}
            </div>
          </div>
          {#if result.difference !== null}
            <div class={["text-sm tabular-nums", amountTone(result.difference) || "text-muted"]}>
              {$content.versusPlan({ difference: format.signedAmount(result.difference) })}
            </div>
          {/if}
        </div>
        <ComparisonTable {comparison} />
        {@render entryList(!books)}
      {/if}
      <SplitPanel
        {settlement}
        profit={result.actual}
        {settings}
        gigs={[{ ...played, label: "" }]}
        {members}
        {people}
        ready={over || entries.length > 0}
        {tour}
      />
      {@render addActions()}
    </div>
  {/snippet}
  {#snippet form()}
    <div class="flex flex-col gap-5">
      {@render bookedClearedNotice()}
      {#if entries.length > 0}
        {@render entryList(true)}
      {/if}
      {#if open}
        {#key open}
          <EntryForm
            draft={open}
            {access}
            {userId}
            {people}
            {errors}
            onsaved={() => (open = null)}
            oncancel={() => (open = null)}
          />
        {/key}
      {:else}
        {@render addActions()}
      {/if}
      {#if books}
        <SettlementAdjustments
          {planned}
          {engineers}
          errors={{ engineerShare: errors.engineerShare, _: open ? undefined : errors._ }}
          onsaved={() => (editing = engineers.length > 1)}
        />
      {/if}
    </div>
  {/snippet}
</Section>
