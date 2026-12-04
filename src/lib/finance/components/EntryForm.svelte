<script lang="ts">
  import { page } from "$app/state";
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import DateInput from "@gaffa/ui/DateInput.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import FileInput from "@gaffa/ui/FileInput.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import RadioCard from "@gaffa/ui/RadioCard.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { fileProblem } from "#lib/attachment/attachment.js";
  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import { ledgerCategories, ledgerDirections } from "#lib/enums.js";
  import type { LedgerCategory, LedgerDirection } from "#lib/enums.js";
  import type { ValidationMessage } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { Member } from "#lib/user/user.types.js";

  import { asksIfPaid } from "../entryAccess";
  import type { EntryAccess } from "../entryAccess";
  import { defaultDirection, payerChoices, queryAction, receiptCategories } from "../finance";
  import type { OpenEntry } from "../finance";

  let {
    draft,
    access,
    userId,
    people = [],
    errors,
    lead,
    onsaved,
    oncancel,
  }: {
    draft: OpenEntry;
    access: EntryAccess;
    userId: Member["id"] | undefined;
    people?: Pick<Member, "id" | "name">[];
    errors: Record<string, string>;
    lead?: Snippet;
    onsaved: () => void;
    oncancel: () => void;
  } = $props();

  const content = useIntlayer("EntryForm");
  const format = useFormat();

  const books = $derived(access === "all");
  const isNew = $derived(draft.id === null);

  let direction = $derived<LedgerDirection>(draft.direction);
  let category = $derived<LedgerCategory>(draft.category);
  let payer = $derived(draft.heldBy?.id ?? "");
  let paid = $derived(!draft.payLater);
  let problem = $state<ValidationMessage>();

  const categories = $derived(
    books ? ledgerCategories : [...new Set([...receiptCategories, draft.category])],
  );
  const directionOptions = $derived(
    Object.fromEntries(ledgerDirections.map((key) => [key, $content.directions[key].value])),
  );
  const categoryOptions = $derived(
    Object.fromEntries(categories.map((key) => [key, $content.categories[key].value])),
  );
  const payerOptions = $derived({
    "": $content.bandAccount.value,
    ...Object.fromEntries(
      payerChoices(people, draft.heldBy).map((person) => [person.id, person.name]),
    ),
  });
  const asksPaid = $derived(asksIfPaid(access, direction, payer === ""));
  const title = $derived.by(() => {
    if (!isNew) {
      return $content.editTitle;
    }
    return books ? $content.newTitle : $content.submitTitle;
  });

  function pickCategory(event: Event & { currentTarget: HTMLSelectElement }) {
    const picked = ledgerCategories.find((key) => key === event.currentTarget.value);
    if (picked) {
      direction = defaultDirection(picked);
    }
  }

  function pickFile(event: Event & { currentTarget: HTMLInputElement }) {
    const file = event.currentTarget.files?.[0];
    problem = file ? fileProblem(file) : undefined;
  }
</script>

<SectionForm
  action={queryAction(isNew ? "addEntry" : "updateEntry", page.url.search)}
  label={isNew && !books ? $content.submit.value : undefined}
  upload
  {onsaved}
  {oncancel}
>
  <h3 class="text-sm font-semibold">{title}</h3>
  {#if errors._}
    <Message tone="danger">{errors._}</Message>
  {/if}
  {#if !isNew}
    <input type="hidden" name="id" value={draft.id} />
  {/if}
  {#if !books}
    <input type="hidden" name="direction" value="expense" />
  {/if}
  {#if access === "paidByMe"}
    <input type="hidden" name="heldById" value={userId} />
  {/if}
  {@render lead?.()}
  <div class="grid gap-4 sm:grid-cols-2">
    <Field label={$content.category} error={errors.category}>
      <Select
        name="category"
        options={categoryOptions}
        bind:value={category}
        onchange={pickCategory}
      />
    </Field>
    {#if books}
      <Field label={$content.direction} error={errors.direction}>
        <Select name="direction" options={directionOptions} bind:value={direction} />
      </Field>
    {/if}
    <Field label={$content.amount} error={errors.amount}>
      <Input name="amount" inputmode="decimal" value={format.number(draft.amount)} />
    </Field>
    <Field label={$content.date} hint={$content.dateHint} error={errors.date}>
      <DateInput name="date" value={draft.date} />
    </Field>
    <Field class="sm:col-span-2" label={$content.note} error={errors.note}>
      <Input name="note" value={draft.note} placeholder={$content.notePlaceholder} />
    </Field>
    {#if books}
      <Field
        label={direction === "income" ? $content.whereIsCash : $content.whoPaid}
        error={errors.heldById}
      >
        <Select name="heldById" options={payerOptions} bind:value={payer} />
      </Field>
    {:else if access === "own"}
      <fieldset class="flex flex-col gap-2 sm:col-span-2">
        <Label as="legend">{$content.whoPaid}</Label>
        <RadioCard
          name="heldById"
          value={userId ?? ""}
          bind:group={payer}
          label={$content.paidMyself}
          description={$content.paidMyselfHint}
        />
        <RadioCard
          name="heldById"
          value=""
          bind:group={payer}
          label={$content.paidByBand}
          description={paid ? $content.paidByBandHint : undefined}
        />
      </fieldset>
    {/if}
    {#if asksPaid}
      <div class="sm:col-span-2">
        <Checkbox label={$content.alreadyPaid} bind:checked={paid} />
        {#if !paid}
          <input type="hidden" name="payLater" value="on" />
        {/if}
      </div>
    {/if}
    <div class="flex flex-col gap-2 sm:col-span-2">
      <Field
        label={$content.receipt}
        hint={$content.receiptHint}
        error={problem ? $content.problems[problem].value : errors.receipt}
      >
        <FileInput
          name="receipt"
          accept="image/*,.heic,application/pdf"
          buttonLabel={$content.fileInput.choose}
          emptyText={$content.fileInput.none}
          clearLabel={$content.fileInput.clear}
          onchange={pickFile}
        />
      </Field>
      {#if draft.receipt}
        <p class="text-sm text-muted">{$content.currentReceipt({ name: draft.receipt.name })}</p>
        <Checkbox name="removeReceipt" label={$content.removeReceipt} />
      {/if}
    </div>
  </div>
  {#snippet extra()}
    {#if !isNew}
      <div class="mr-auto">
        <ConfirmButton
          message={$content.deleteQuestion}
          label={$content.delete}
          formaction={queryAction("deleteEntry", page.url.search)}
        />
      </div>
    {/if}
  {/snippet}
</SectionForm>
