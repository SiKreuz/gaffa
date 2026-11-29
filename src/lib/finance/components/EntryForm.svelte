<script lang="ts">
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import { ledgerCategories, ledgerDirections } from "#lib/enums.js";
  import type { LedgerCategory, LedgerDirection } from "#lib/enums.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { LedgerEntryId } from "#lib/ids.js";

  import { defaultDirection } from "../finance";
  import type { EntryDraft } from "../finance";

  let {
    draft,
    errors,
    onsaved,
    oncancel,
  }: {
    draft: EntryDraft & { id: LedgerEntryId | null };
    errors: Record<string, string>;
    onsaved: () => void;
    oncancel: () => void;
  } = $props();

  const content = useIntlayer("EntryForm");
  const format = useFormat();

  let direction = $derived<LedgerDirection>(draft.direction);
  let category = $derived<LedgerCategory>(draft.category);

  const directionOptions = $derived(
    Object.fromEntries(ledgerDirections.map((key) => [key, $content.directions[key].value])),
  );
  const categoryOptions = $derived(
    Object.fromEntries(ledgerCategories.map((key) => [key, $content.categories[key].value])),
  );

  function pickCategory(event: Event & { currentTarget: HTMLSelectElement }) {
    const picked = ledgerCategories.find((key) => key === event.currentTarget.value);
    if (picked) {
      direction = defaultDirection(picked);
    }
  }
</script>

<SectionForm action={draft.id === null ? "?/addEntry" : "?/updateEntry"} {onsaved} {oncancel}>
  <h3 class="text-sm font-semibold">
    {draft.id === null ? $content.newTitle : $content.editTitle}
  </h3>
  {#if draft.id !== null}
    <input type="hidden" name="id" value={draft.id} />
  {/if}
  <div class="grid gap-4 sm:grid-cols-2">
    <Field label={$content.category} error={errors.category}>
      <Select
        name="category"
        options={categoryOptions}
        bind:value={category}
        onchange={pickCategory}
      />
    </Field>
    <Field label={$content.direction} error={errors.direction}>
      <Select name="direction" options={directionOptions} bind:value={direction} />
    </Field>
    <Field label={$content.amount} error={errors.amount}>
      <Input name="amount" inputmode="decimal" value={format.number(draft.amount)} />
    </Field>
    <Field label={$content.date} hint={$content.dateHint} error={errors.date}>
      <Input type="date" name="date" value={draft.date} />
    </Field>
    <div class="sm:col-span-2">
      <Field label={$content.note} error={errors.note}>
        <Input name="note" value={draft.note} placeholder={$content.notePlaceholder} />
      </Field>
    </div>
  </div>
  {#snippet extra()}
    {#if draft.id !== null}
      <div class="mr-auto">
        <ConfirmButton
          message={$content.deleteQuestion}
          label={$content.delete}
          formaction="?/deleteEntry"
        />
      </div>
    {/if}
  {/snippet}
</SectionForm>
