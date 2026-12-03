<script lang="ts">
  import { enhance } from "$app/forms";
  import type { SubmitFunction } from "$app/forms";
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Truncate from "@gaffa/ui/Truncate.svelte";
  import { Download, Paperclip } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import type { LedgerEntryId } from "#lib/ids.js";

  import { bulkChange, checkKinds, doneOnceTicked, settledLabel, stampOf } from "../checks";
  import type { CheckKind } from "../checks";
  import { bookedAmount, gigPlace } from "../finance";
  import { zipSearch } from "../receiptZip";
  import type { TodoGroup, TodoSection } from "../todo";
  import type { TodoEntry } from "../todo.types";
  import { amountTone } from "../tone";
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
  const posted = (ids: readonly LedgerEntryId[]) =>
    JSON.stringify(ids.map((id) => ({ kind: "entry", id })));
  const checkName = (check: CheckKind) => $content.checks[check].value;

  function announced(entry: TodoEntry, check: CheckKind, on: boolean): string {
    const what = described(entry);
    if (on && doneOnceTicked(entry, check)) {
      return (hidesDone ? $content.announce.doneAndGone : $content.announce.done)({ entry: what })
        .value;
    }
    const said = on ? $content.announce.ticked : $content.announce.cleared;
    return said({ check: checkName(check), entry: what }).value;
  }

  const stay = { reset: false, navigate: false };

  function tickOne(id: TodoEntry["id"], check: CheckKind): SubmitFunction {
    return ({ formData, formElement }) => {
      const on = formData.has("on");
      const entry = entries.find((candidate) => candidate.id === id);
      const restoreFocus = keepFocus(formElement.closest("tr") ?? formElement, check);
      return async ({ result, update }) => {
        if (result.type === "success") {
          onresult?.(entry ? announced(entry, check, on) : "");
        } else {
          onresult?.("");
          const box = formElement.elements.namedItem("on");
          if (box instanceof HTMLInputElement) {
            box.checked = !on;
          }
        }
        await update(stay);
        restoreFocus();
      };
    };
  }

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

  function submitNow(event: Event & { currentTarget: HTMLInputElement }) {
    event.currentTarget.form?.requestSubmit();
  }
</script>

{#snippet bulk(check: CheckKind, change: ReturnType<typeof bulkChange>)}
  {#if change.ids.length > 0}
    <form method="POST" action="?/setCheck" use:enhance={tickAll(check)}>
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
  {@const label = check === "settled" ? settledLabel(entry) : null}
  <td class="px-2 py-1.5 whitespace-nowrap">
    {#if check === "settled" && label === null}
      <span aria-hidden="true" class="text-muted">{$content.dash}</span>
      <span class="sr-only">{$content.notNeeded}</span>
    {:else}
      <form method="POST" action="?/setCheck" use:enhance={tickOne(entry.id, check)}>
        <input type="hidden" name="items" value={posted([entry.id])} />
        <input type="hidden" name="check" value={check} />
        {#if label === null}
          <Checkbox
            name="on"
            value="1"
            checked={stampOf(entry, check) !== null}
            label={$content.tick({ check: checkName(check), entry: described(entry) }).value}
            hideLabel
            onchange={submitNow}
          />
        {:else}
          <Checkbox
            name="on"
            value="1"
            checked={stampOf(entry, check) !== null}
            label={$content.settledLabels[label].value}
            aria-label={$content.tickSettled({
              check: checkName(check),
              label: $content.settledLabels[label].value,
              entry: described(entry),
            }).value}
            onchange={submitNow}
          />
        {/if}
      </form>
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
      class="w-full min-w-[48rem] text-sm"
      aria-label={$content.entries({ group: name }).value}
    >
      <thead class="text-xs font-semibold tracking-wider text-muted uppercase">
        <tr>
          <th scope="col" class="px-3 py-2 text-left">{$content.columns.date}</th>
          <th scope="col" class="px-2 py-2 text-left">{$content.columns.who}</th>
          <th scope="col" class="w-full px-2 py-2 text-left">{$content.columns.what}</th>
          <th scope="col" class="px-2 py-2 text-right">{$content.columns.amount}</th>
          <th scope="col" class="px-2 py-2 text-left">{$content.columns.receipt}</th>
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
            {@const amount = bookedAmount(entry)}
            <tr class="border-t border-border">
              <td class="px-3 py-1.5 whitespace-nowrap text-muted tabular-nums">
                {format.dayMonthOf(entry.date)}
              </td>
              <td class="max-w-40 px-2 py-1.5"><Truncate>{whoOf(entry)}</Truncate></td>
              <th scope="row" class="max-w-0 px-2 py-1.5 text-left font-normal">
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
