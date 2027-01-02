<script lang="ts">
  import type { SubmitFunction } from "$app/forms";
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Truncate from "@gaffa/ui/Truncate.svelte";
  import { Download, Paperclip } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import { enhance } from "#lib/enhance.js";
  import { useFormat } from "#lib/i18n/context.js";

  import {
    bulkChange,
    checkKinds,
    checksFor,
    doneOnceTicked,
    settledLabel,
    stampOf,
  } from "../checks";
  import type { CheckKind, SettledLabel } from "../checks";
  import { bookedAmount, gigPlace } from "../finance";
  import { zipSearch } from "../receiptZip";
  import type { TodoGroup, TodoSection } from "../todo";
  import type { TodoEntry } from "../todo.types";
  import { amountTone } from "../tone";
  import TodoCheck from "./TodoCheck.svelte";
  import TodoColumns from "./TodoColumns.svelte";
  import { keepFocus } from "./todoFocus";

  let {
    group,
    hidesDone = true,
    onresult,
  }: { group: TodoGroup; hidesDone?: boolean; onresult?: (message: string) => void } = $props();

  const content = useIntlayer("TodoGroup");
  const format = useFormat();

  const headingId = $derived(`todo-${group.key}`);
  const entries = $derived(group.sections.flatMap((section) => section.entries));
  const bulks = $derived(
    checkKinds.map((check) => ({ check, change: bulkChange(entries, check) })),
  );
  const name = $derived.by(() => {
    if (group.kind === "gig") {
      return gigPlace(group.gig);
    }
    if (group.kind === "tour") {
      return group.tour.name;
    }
    return $content.band({ month: format.month(`${group.month}-01`) }).value;
  });
  const dates = $derived.by(() => {
    if (group.kind === "gig") {
      return format.date(group.gig.date);
    }
    if (group.kind === "tour" && group.tour.start !== null && group.tour.end !== null) {
      return format.dayRange(group.tour.start, group.tour.end);
    }
    return null;
  });

  const whatOf = (entry: TodoEntry) => entry.note || $content.categories[entry.category].value;
  const whoOf = (entry: TodoEntry) => entry.heldBy?.name ?? $content.bandAccount.value;
  const described = (entry: TodoEntry) =>
    `${whatOf(entry)}, ${whoOf(entry)}, ${format.dayMonthOf(entry.date)}`;
  const posted = (ids: readonly TodoEntry["id"][]) =>
    JSON.stringify(ids.map((id) => ({ kind: "entry", id })));
  const checkName = (check: CheckKind) => $content.checks[check].value;

  function labelOf(entry: TodoEntry, check: CheckKind, label: SettledLabel | null): string {
    const names = { check: checkName(check), entry: described(entry) };
    return label === null
      ? $content.tick(names).value
      : $content.tickSettled({ ...names, label: $content.settledLabels[label].value }).value;
  }

  function announced(entry: TodoEntry, check: CheckKind, on: boolean): string {
    const what = described(entry);
    if (on && doneOnceTicked(entry, check, checksFor(entry))) {
      return (hidesDone ? $content.announce.doneAndGone : $content.announce.done)({ entry: what })
        .value;
    }
    const said = on ? $content.announce.ticked : $content.announce.cleared;
    return said({ check: checkName(check), entry: what }).value;
  }

  const stay = { reset: false, navigate: false };

  function tickAll(check: CheckKind): SubmitFunction {
    return ({ formData, formElement }) => {
      const card = formElement.closest("[data-todo-group]") ?? formElement;
      const restoreFocus = keepFocus(card, check, formElement.closest("td"));
      const said = formData.has("on") ? $content.announce.tickedAll : $content.announce.clearedAll;
      const message = said({ check: checkName(check), group: name }).value;
      return async ({ result, update }) => {
        onresult?.(result.type === "success" ? message : "");
        await update(stay);
        restoreFocus();
      };
    };
  }
</script>

{#snippet bulk(check: CheckKind, change: ReturnType<typeof bulkChange>)}
  {#if change.ids.length > 0}
    <form method="POST" action="?/setCheck" {@attach enhance(tickAll(check))}>
      <input type="hidden" name="items" value={posted(change.ids)} />
      <input type="hidden" name="check" value={check} />
      {#if change.on}
        <input type="hidden" name="on" value="1" />
        <Button
          type="submit"
          variant="subtle"
          size="xs"
          aria-label={$content.tickAll({ check: checkName(check), group: name })}
        >
          {$content.all}
        </Button>
      {:else}
        <ConfirmButton
          size="xs"
          message={$content.clearQuestion({ check: checkName(check), group: name }).value}
          label={$content.clearAll({ check: checkName(check), group: name }).value}
        >
          {$content.allClear}
        </ConfirmButton>
      {/if}
    </form>
  {/if}
{/snippet}

{#snippet checkCell(entry: TodoEntry, check: CheckKind)}
  {const label = $derived(check === "settled" ? settledLabel(entry) : null)}
  <td class="px-2 py-1.5 whitespace-nowrap">
    {#if check === "settled" && label === null}
      <span aria-hidden="true" class="text-muted">{$content.dash}</span>
      <span class="sr-only">{$content.notNeeded}</span>
    {:else}
      <TodoCheck
        item={{ kind: "entry", id: entry.id }}
        {check}
        checked={stampOf(entry, check) !== null}
        caption={label === null ? null : $content.settledLabels[label].value}
        label={labelOf(entry, check, label)}
        announced={(on) => announced(entry, check, on)}
        {onresult}
      />
    {/if}
  </td>
{/snippet}

{#snippet sectionTitle(section: TodoSection)}
  <tr class="border-t border-border bg-surface-2">
    <th scope="rowgroup" colspan="8" class="px-3 py-1.5 text-left text-xs font-semibold text-muted">
      {#if section.gig}
        {gigPlace(section.gig)}
        <span class="font-normal">{format.date(section.gig.date)}</span>
      {:else}
        {$content.tourGeneral}
      {/if}
    </th>
  </tr>
{/snippet}

<Card as="section" padding="none" aria-labelledby={headingId} data-todo-group>
  <header class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
    <div class="flex min-w-0 flex-wrap items-baseline gap-x-3">
      <h2 id={headingId} class="font-semibold">
        {#if group.kind === "gig"}
          <Link href={`${resolve("/gigs/[id]", { id: group.gig.id })}#settlement`} variant="quiet">
            {name}
          </Link>
        {:else if group.kind === "tour"}
          <Link
            href={`${resolve("/tours/[id]", { id: group.tour.id })}#settlement`}
            variant="quiet"
          >
            {name}
          </Link>
        {:else}
          {name}
        {/if}
      </h2>
      {#if dates}
        <span class="text-sm text-muted">{dates}</span>
      {/if}
    </div>
    <div class="flex items-center gap-3">
      <span class="text-sm text-muted tabular-nums">
        {$content.steps({ done: String(group.steps.done), total: String(group.steps.total) })}
      </span>
      <Button
        size="xs"
        variant="subtle"
        href={`${resolve("/finances/receipts.zip")}?${zipSearch(group)}`}
        download
        aria-label={$content.zipOf({ group: name })}
      >
        <Download />
        {$content.zip}
      </Button>
    </div>
  </header>
  <div class="relative overflow-x-auto border-t border-border">
    <table
      class="w-full min-w-[66rem] table-fixed text-sm"
      aria-label={$content.entries({ group: name }).value}
    >
      <TodoColumns />
      <thead class="text-xs font-semibold tracking-wider text-muted uppercase">
        <tr>
          <th scope="col" class="px-3 py-2 text-left whitespace-nowrap">{$content.columns.date}</th>
          <th scope="col" class="px-2 py-2 text-left whitespace-nowrap">{$content.columns.who}</th>
          <th scope="col" class="px-2 py-2 text-left whitespace-nowrap">{$content.columns.what}</th>
          <th scope="col" class="px-2 py-2 text-right whitespace-nowrap">
            {$content.columns.amount}
          </th>
          <th scope="col" class="px-2 py-2 text-left whitespace-nowrap">
            {$content.columns.receipt}
          </th>
          {#each checkKinds as check (check)}
            <th scope="col" class="px-2 py-2 text-left whitespace-nowrap">
              {$content.checks[check]}
            </th>
          {/each}
        </tr>
        {#if bulks.some(({ change }) => change.ids.length > 0)}
          <tr class="tracking-normal normal-case">
            <td colspan="5"></td>
            {#each bulks as { check, change } (check)}
              <td class="px-2 pb-2 whitespace-nowrap">{@render bulk(check, change)}</td>
            {/each}
          </tr>
        {/if}
      </thead>
      {#each group.sections as section (section.gig?.id ?? "")}
        <tbody>
          {#if group.kind === "tour"}
            {@render sectionTitle(section)}
          {/if}
          {#each section.entries as entry (entry.id)}
            {const amount = $derived(bookedAmount(entry))}
            <tr class="border-t border-border">
              <td class="px-3 py-1.5 whitespace-nowrap text-muted tabular-nums">
                {format.dayMonthOf(entry.date)}
              </td>
              <td class="px-2 py-1.5"><Truncate>{whoOf(entry)}</Truncate></td>
              <th scope="row" class="px-2 py-1.5 text-left font-normal">
                <Truncate>{whatOf(entry)}</Truncate>
              </th>
              <td
                class={[
                  "px-2 py-1.5 text-right whitespace-nowrap tabular-nums",
                  amountTone(amount),
                ]}
              >
                {format.signedAmount(amount)}
              </td>
              <td class="px-2 py-1.5">
                {#if entry.receipt}
                  <IconButton
                    href={resolve("/finances/receipts/[id]", { id: entry.id })}
                    target="_blank"
                    rel="noopener"
                    label={$content.openReceipt({ name: entry.receipt.name })}
                  >
                    <Paperclip />
                  </IconButton>
                {:else}
                  <Badge size="sm" tone="warning">{$content.missing}</Badge>
                {/if}
              </td>
              {#each checkKinds as check (check)}
                {@render checkCell(entry, check)}
              {/each}
            </tr>
          {/each}
        </tbody>
      {/each}
    </table>
  </div>
</Card>
