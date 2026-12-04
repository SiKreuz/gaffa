<script lang="ts">
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { Pencil, Plus, Receipt, Scale } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";
  import type { Settings } from "#lib/settings/settings.types.js";
  import { currentRoles } from "#lib/user/access.svelte.js";
  import type { Member } from "#lib/user/user.types.js";

  import { entryAccess, lockedByChecks, mayChange } from "../entryAccess";
  import { bookedAmount, gigPlace, receiptDraft } from "../finance";
  import type { OpenEntry } from "../finance";
  import type { TourBooks } from "../finance.types";
  import { amountTone } from "../tone";
  import { tourComparison } from "../tourBooks";
  import EntryForm from "./EntryForm.svelte";
  import EntryMeta from "./EntryMeta.svelte";
  import SplitPanel from "./SplitPanel.svelte";

  let {
    books,
    date,
    people,
    userId,
    errors,
    members,
    settings,
    bookedCleared = false,
    editing = $bindable(false),
  }: {
    books: TourBooks;
    date: string;
    people: Pick<Member, "id" | "name">[];
    userId: UserId | undefined;
    errors: Record<string, string>;
    members: Pick<Member, "id" | "name">[];
    settings: Pick<Settings, "bandCutPercent" | "engineerMinimum" | "engineerBeforeCut">;
    bookedCleared?: boolean;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("TourSettlementSection");
  const format = useFormat();
  const access = $derived(entryAccess(currentRoles()));
  const keepsBooks = $derived(access === "all");
  const comparison = $derived(tourComparison(books));
  const me = $derived(people.find((person) => person.id === userId) ?? null);
  const empty = $derived(books.gigs.length === 0 && books.entries.length === 0);
  const locked = $derived(books.settlement !== null);
  const booked = $derived(
    books.entries.length > 0 || books.gigs.some((gig) => gig.booked.length > 0),
  );
  const played = $derived(
    books.gigs
      .filter((gig) => gig.confirmed)
      .map((gig) => ({ ...gig, label: `${gigPlace(gig)} · ${format.shortDay(gig.date)}` })),
  );

  let open = $state<OpenEntry | null>(null);

  function start(entry: OpenEntry) {
    open = entry;
    editing = true;
  }

  function close() {
    open = null;
    editing = false;
  }

  const blank = (): OpenEntry => ({
    id: null,
    direction: "expense",
    category: "travel",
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

{#snippet figure(label: string, amount: number | null, toned = false, signed = false)}
  <div class="flex items-baseline justify-between gap-3 sm:block">
    <dt class="text-xs text-muted">{label}</dt>
    <dd class={["text-xl font-semibold tabular-nums", toned && amountTone(amount)]}>
      {signed ? format.signedAmount(amount) : format.amount(amount)}
    </dd>
  </div>
{/snippet}

<Section id="settlement" title={$content.title} icon={Scale} editable={false} bind:editing>
  {#snippet summary()}
    <div class="flex flex-col gap-5">
      {#if bookedCleared}
        <Message tone="warning">{$content.bookedCleared}</Message>
      {/if}
      {#if empty}
        <p class="text-sm text-muted">{$content.noGigs}</p>
      {:else}
        <div role="group" aria-label={$content.figures}>
          <dl class="grid gap-2 sm:grid-cols-3 sm:gap-4">
            {@render figure($content.expected.value, comparison.expected)}
            {@render figure($content.actual.value, comparison.totals.result, true)}
            {@render figure($content.difference.value, comparison.difference, true, true)}
          </dl>
        </div>
        <table class="w-full text-sm tabular-nums">
          <caption class="sr-only">{$content.caption}</caption>
          <thead class="text-xs text-muted max-sm:hidden">
            <tr>
              <th scope="col" class="py-1.5 pr-3 text-left font-medium">{$content.gig}</th>
              <th scope="col" class="py-1.5 pl-3 text-right font-medium">{$content.income}</th>
              <th scope="col" class="py-1.5 pl-3 text-right font-medium">{$content.costs}</th>
              <th scope="col" class="py-1.5 pl-3 text-right font-medium">{$content.result}</th>
            </tr>
          </thead>
          <tbody>
            {#each comparison.rows as row (row.gig.id)}
              <tr
                class={[
                  "border-t border-border max-sm:grid max-sm:grid-cols-3 max-sm:gap-x-3 max-sm:py-1.5",
                  row.estimated && "text-muted",
                ]}
              >
                <th
                  scope="row"
                  class="py-1.5 pr-3 text-left font-normal max-sm:col-span-3 max-sm:p-0"
                >
                  <span class="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{gigPlace(row.gig)}</span>
                    <span class="text-muted">{format.shortDay(row.gig.date)}</span>
                    {#if row.estimated}<Badge size="sm">{$content.estimated}</Badge>{/if}
                  </span>
                </th>
                <td
                  class="py-1.5 pl-3 text-right max-sm:row-start-2 max-sm:p-0 max-sm:text-left max-sm:before:block max-sm:before:text-xs max-sm:before:font-normal max-sm:before:text-muted max-sm:before:content-[attr(data-label)]"
                  data-label={$content.income.value}>{format.amount(row.income)}</td
                >
                <td
                  class="py-1.5 pl-3 text-right max-sm:row-start-2 max-sm:p-0 max-sm:text-left max-sm:before:block max-sm:before:text-xs max-sm:before:font-normal max-sm:before:text-muted max-sm:before:content-[attr(data-label)]"
                  data-label={$content.costs.value}>{format.amount(row.costs)}</td
                >
                <td
                  class={[
                    "py-1.5 pl-3 text-right max-sm:row-start-2 max-sm:p-0 max-sm:text-left max-sm:before:block max-sm:before:text-xs max-sm:before:font-normal max-sm:before:text-muted max-sm:before:content-[attr(data-label)]",
                    !row.estimated && amountTone(row.result),
                  ]}
                  data-label={$content.result.value}
                >
                  {format.signedAmount(row.result)}
                </td>
              </tr>
            {/each}
            {#each books.entries as entry (entry.id)}
              {@const amount = bookedAmount(entry)}
              {@const what = entry.note || $content.categories[entry.category].value}
              <tr
                class="border-t border-border max-sm:grid max-sm:grid-cols-3 max-sm:gap-x-3 max-sm:py-1.5"
              >
                <th
                  scope="row"
                  class="pt-1.5 pr-3 text-left font-normal max-sm:col-span-3 max-sm:p-0"
                >
                  {entry.direction === "income"
                    ? $content.tourIncome({ what })
                    : $content.tourCosts({ what })}
                </th>
                <td
                  class="pt-1.5 pl-3 text-right max-sm:row-start-2 max-sm:p-0 max-sm:text-left max-sm:before:block max-sm:before:text-xs max-sm:before:font-normal max-sm:before:text-muted max-sm:before:content-[attr(data-label)]"
                  data-label={$content.income.value}
                >
                  {format.amount(entry.direction === "income" ? entry.amount : null)}
                </td>
                <td
                  class="pt-1.5 pl-3 text-right max-sm:row-start-2 max-sm:p-0 max-sm:text-left max-sm:before:block max-sm:before:text-xs max-sm:before:font-normal max-sm:before:text-muted max-sm:before:content-[attr(data-label)]"
                  data-label={$content.costs.value}
                >
                  {format.amount(entry.direction === "expense" ? entry.amount : null)}
                </td>
                <td
                  class={[
                    "pt-1.5 pl-3 text-right max-sm:row-start-2 max-sm:p-0 max-sm:text-left max-sm:before:block max-sm:before:text-xs max-sm:before:font-normal max-sm:before:text-muted max-sm:before:content-[attr(data-label)]",
                    amountTone(amount),
                  ]}
                  data-label={$content.result.value}
                >
                  {format.signedAmount(amount)}
                </td>
              </tr>
              <tr>
                <td colspan="4" class="pb-1.5">
                  <span class="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <EntryMeta
                      {entry}
                      locked={userId !== undefined && lockedByChecks(access, userId, entry)}
                    />
                    {#if !locked && userId !== undefined && mayChange(access, userId, entry)}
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
                  </span>
                </td>
              </tr>
            {/each}
          </tbody>
          <tfoot>
            <tr
              class="border-t-2 border-border font-semibold max-sm:grid max-sm:grid-cols-3 max-sm:gap-x-3 max-sm:py-1.5"
            >
              <th scope="row" class="py-1.5 pr-3 text-left max-sm:col-span-3 max-sm:p-0"
                >{$content.total}</th
              >
              <td
                class="py-1.5 pl-3 text-right max-sm:row-start-2 max-sm:p-0 max-sm:text-left max-sm:before:block max-sm:before:text-xs max-sm:before:font-normal max-sm:before:text-muted max-sm:before:content-[attr(data-label)]"
                data-label={$content.income.value}>{format.amount(comparison.totals.income)}</td
              >
              <td
                class="py-1.5 pl-3 text-right max-sm:row-start-2 max-sm:p-0 max-sm:text-left max-sm:before:block max-sm:before:text-xs max-sm:before:font-normal max-sm:before:text-muted max-sm:before:content-[attr(data-label)]"
                data-label={$content.costs.value}>{format.amount(comparison.totals.costs)}</td
              >
              <td
                class={[
                  "py-1.5 pl-3 text-right max-sm:row-start-2 max-sm:p-0 max-sm:text-left max-sm:before:block max-sm:before:text-xs max-sm:before:font-normal max-sm:before:text-muted max-sm:before:content-[attr(data-label)]",
                  amountTone(comparison.totals.result),
                ]}
                data-label={$content.result.value}
              >
                {format.signedAmount(comparison.totals.result)}
              </td>
            </tr>
          </tfoot>
        </table>
        {#if comparison.unbooked.length > 0}
          <Message tone="warning" live={false}>
            {$content.unbooked({
              count: comparison.unbooked.length,
              total: books.gigs.length,
              names: format.list(comparison.unbooked.map((gig) => gigPlace(gig))),
            })}
          </Message>
        {/if}
      {/if}
      <SplitPanel
        settlement={books.settlement}
        profit={comparison.totals.result}
        {settings}
        gigs={played}
        {members}
        {people}
        {booked}
        scope="tour"
      />
      {#if !locked}
        <div class="flex flex-wrap items-center gap-2">
          {#if keepsBooks}
            <Button size="sm" onclick={() => start(blank())}><Plus />{$content.add}</Button>
          {/if}
          <Button size="sm" onclick={() => start(ownReceipt())}>
            <Receipt />{$content.addExpense}
          </Button>
        </div>
      {/if}
    </div>
  {/snippet}
  {#snippet form()}
    {#if open}
      {#key open}
        <EntryForm
          draft={open}
          {access}
          {userId}
          {people}
          {errors}
          onsaved={close}
          oncancel={close}
        />
      {/key}
    {/if}
  {/snippet}
</Section>
