<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { Pencil, Plus, Receipt, Scale } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import type { FrozenEstimate, SupportAct } from "#lib/gig/gig.types.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";
  import type { Settings } from "#lib/settings/settings.types.js";
  import type { Tour } from "#lib/tour/tour.types.js";
  import { allowed, currentRoles } from "#lib/user/access.svelte.js";

  import { entryAccess, lockedByChecks, mayChange } from "../entryAccess";
  import { bookedAmount, estimateDrafts, receiptDraft, settlementComparison } from "../finance";
  import type { Expected, OpenEntry } from "../finance";
  import type { LedgerEntry, Settlement } from "../finance.types";
  import type { PlayedGig } from "../split";
  import { amountTone } from "../tone";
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
    locked: boolean;
    bookedCleared?: boolean;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("SettlementSection");
  const format = useFormat();
  const listId = $props.id();

  const access = $derived(entryAccess(currentRoles()));
  const books = $derived(access === "all");
  const comparison = $derived(settlementComparison(expected, entries));
  const drafts = $derived(estimateDrafts(expected, date, lineup));
  const result = $derived(comparison.result);
  const me = $derived(people.find((person) => person.id === userId) ?? null);
  const engineer = $derived(people.find((person) => person.id === played.engineerId) ?? null);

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
    <div class="flex flex-wrap items-center gap-2">
      {#if books}
        <Button size="sm" onclick={() => start(blank())}><Plus />{$content.add}</Button>
      {/if}
      <Button size="sm" onclick={() => start(ownReceipt())}>
        <Receipt />{$content.addExpense}
      </Button>
      {#if books && drafts.length > 0}
        <div
          role="group"
          aria-label={$content.takeOver}
          class="flex min-w-0 flex-wrap items-center gap-2"
        >
          <span class="text-xs text-muted" aria-hidden="true">{$content.takeOver}</span>
          {#each drafts as draft, index (index)}
            <Button
              size="sm"
              variant="subtle"
              class="max-w-full"
              onclick={() =>
                start({ id: null, heldBy: null, payLater: false, receipt: null, ...draft })}
            >
              {@const label = `${$content.categories[draft.category]}${draft.note ? ` ${draft.note}` : ""}`}
              <span class="min-w-0 truncate" title={label}>{label}</span><span class="tabular-nums"
                >{format.amount(draft.amount)}</span
              >
            </Button>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
{/snippet}

{#snippet entryList(editable: boolean)}
  <div class="flex flex-col gap-1">
    <h3 id={listId} class="text-xs font-semibold tracking-wide text-muted uppercase">
      {$content.entries}
    </h3>
    <ul aria-labelledby={listId} class="flex flex-col divide-y divide-border">
      {#each entries as entry (entry.id)}
        {@const amount = bookedAmount(entry)}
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
        <table class="w-full text-sm tabular-nums">
          <caption class="sr-only">{$content.caption}</caption>
          <thead class="text-xs text-muted max-sm:hidden">
            <tr>
              <th scope="col" class="py-1.5 pr-3 text-left font-medium">{$content.position}</th>
              <th scope="col" class="py-1.5 pl-3 text-right font-medium">{$content.expected}</th>
              <th scope="col" class="py-1.5 pl-3 text-right font-medium">{$content.actual}</th>
              <th scope="col" class="py-1.5 pl-3 text-right font-medium">{$content.difference}</th>
            </tr>
          </thead>
          <tbody>
            {#each comparison.lines as line (line.key)}
              <tr
                class="border-t border-border max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-x-3 max-sm:py-1.5"
              >
                <th scope="row" class="py-1.5 pr-3 text-left font-normal max-sm:p-0">
                  {$content.categories[line.key]}
                </th>
                <td
                  class="py-1.5 pl-3 text-right text-muted max-sm:row-start-2 max-sm:p-0 max-sm:text-left max-sm:text-xs max-sm:font-normal max-sm:text-muted max-sm:before:mr-1 max-sm:before:content-[attr(data-label)]"
                  data-label={$content.expected.value}
                >
                  {format.amount(line.expected)}
                </td>
                <td class="py-1.5 pl-3 text-right max-sm:col-start-2 max-sm:row-start-1 max-sm:p-0"
                  >{format.amount(line.actual)}</td
                >
                <td
                  class="py-1.5 pl-3 text-right text-muted max-sm:col-start-2 max-sm:row-start-2 max-sm:p-0 max-sm:text-xs"
                >
                  {format.signedAmount(line.difference)}
                </td>
              </tr>
            {/each}
          </tbody>
          <tfoot>
            <tr
              class="border-t-2 border-border font-semibold max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-x-3 max-sm:py-1.5"
            >
              <th scope="row" class="py-1.5 pr-3 text-left max-sm:p-0">{$content.result}</th>
              <td
                class="py-1.5 pl-3 text-right max-sm:row-start-2 max-sm:p-0 max-sm:text-left max-sm:text-xs max-sm:font-normal max-sm:text-muted max-sm:before:mr-1 max-sm:before:content-[attr(data-label)]"
                data-label={$content.expected.value}
              >
                {format.amount(result.expected)}
              </td>
              <td
                class={[
                  "py-1.5 pl-3 text-right max-sm:col-start-2 max-sm:row-start-1 max-sm:p-0",
                  amountTone(result.actual),
                ]}>{format.amount(result.actual)}</td
              >
              <td
                class={[
                  "py-1.5 pl-3 text-right max-sm:col-start-2 max-sm:row-start-2 max-sm:p-0 max-sm:text-xs",
                  amountTone(result.difference),
                ]}
              >
                {format.signedAmount(result.difference)}
              </td>
            </tr>
          </tfoot>
        </table>
        {@render entryList(!books)}
      {/if}
      <SplitPanel
        {settlement}
        profit={result.actual}
        {settings}
        gigs={[{ ...played, label: "" }]}
        {members}
        {people}
        booked={entries.length > 0}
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
          engineer={engineer?.name ?? null}
          share={played.engineerShare ?? null}
          errors={{ engineerShare: errors.engineerShare, _: open ? undefined : errors._ }}
          onsaved={() => (editing = false)}
        />
      {/if}
    </div>
  {/snippet}
</Section>
