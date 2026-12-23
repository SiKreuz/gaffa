<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import { Plus, Receipt } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import type { EntryDraft, OpenEntry } from "../finance";

  let {
    books,
    blank,
    receipt,
    drafts,
    onstart,
  }: {
    books: boolean;
    blank: OpenEntry;
    receipt: OpenEntry;
    drafts: EntryDraft[];
    onstart: (entry: OpenEntry) => void;
  } = $props();

  const content = useIntlayer("EntryActions");
  const format = useFormat();
</script>

<div class="flex flex-wrap items-center gap-2">
  {#if books}
    <Button size="sm" onclick={() => onstart(blank)}><Plus />{$content.add}</Button>
  {/if}
  <Button size="sm" onclick={() => onstart(receipt)}><Receipt />{$content.addExpense}</Button>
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
            onstart({ id: null, heldBy: null, payLater: false, receipt: null, ...draft })}
        >
          {const label = $derived(
            `${$content.categories[draft.category]}${draft.note ? ` ${draft.note}` : ""}`,
          )}
          <span class="min-w-0 truncate" title={label}>{label}</span><span class="tabular-nums"
            >{format.amount(draft.amount)}</span
          >
        </Button>
      {/each}
    </div>
  {/if}
</div>
