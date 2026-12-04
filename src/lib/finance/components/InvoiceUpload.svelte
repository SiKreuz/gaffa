<script lang="ts">
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import FileInput from "@gaffa/ui/FileInput.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SectionForm from "#lib/components/SectionForm.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import type { ShareId, UserId } from "#lib/ids.js";

  import { invoiceable, scopeName, sumOf, uninvoicedByPerson } from "../invoice";
  import type { ShareLine } from "../invoice.types";

  let {
    shares,
    userId,
    picker = false,
    errors = {},
    onuploaded,
  }: {
    shares: ShareLine[];
    userId: UserId;
    picker?: boolean;
    errors?: Record<string, string>;
    onuploaded?: () => void;
  } = $props();

  const content = useIntlayer("InvoiceUpload");
  const format = useFormat();

  const people = $derived(uninvoicedByPerson(shares).map(({ person }) => person));
  let chosenPerson = $state<UserId | null>(null);
  const person = $derived(
    people.find((found) => found.id === chosenPerson)?.id ??
      people.find((found) => found.id === userId)?.id ??
      people[0]?.id ??
      userId,
  );
  const candidates = $derived(
    shares.filter((share) => share.person.id === person && invoiceable(share)),
  );
  let picked = $state<ShareId[]>([]);
  let fileInput = $state<ReturnType<typeof FileInput>>();
  const chosen = $derived(candidates.filter((share) => picked.includes(share.id)));

  const labelOf = ({ scope }: ShareLine) =>
    scope.kind === "gig"
      ? $content.shareOn({ name: scopeName(scope), date: format.date(scope.gig.date) }).value
      : scopeName(scope);

  function uploaded() {
    picked = [];
    chosenPerson = null;
    fileInput?.clear();
    onuploaded?.();
  }

  function pickPerson(event: Event & { currentTarget: HTMLSelectElement }) {
    chosenPerson = people.find((found) => found.id === event.currentTarget.value)?.id ?? null;
    picked = [];
  }

  function toggle(id: ShareId, on: boolean) {
    picked = on ? [...picked, id] : picked.filter((other) => other !== id);
  }
</script>

<section aria-labelledby="invoice-upload" class="flex flex-col gap-3">
  <h2 id="invoice-upload" class="text-xs font-semibold tracking-wider text-muted uppercase">
    {$content.title}
  </h2>
  {#if people.length === 0}
    <p class="text-sm text-muted">{$content.nothingOpen}</p>
  {:else}
    <SectionForm
      action="?view=shares&/uploadInvoice"
      label={$content.submit.value}
      upload
      onsaved={uploaded}
    >
      {#if picker}
        <Field label={$content.person}>
          <Select
            value={person}
            options={Object.fromEntries(people.map((found) => [found.id, found.name]))}
            onchange={pickPerson}
          />
        </Field>
        <input type="hidden" name="userId" value={person} />
      {/if}
      <fieldset
        class="flex flex-col gap-2"
        aria-describedby={errors.shares ? "invoice-shares-error" : undefined}
      >
        <Label as="legend">{$content.forWhich}</Label>
        {#each candidates as share (share.id)}
          <div class="flex items-baseline justify-between gap-3">
            <Checkbox
              label={labelOf(share)}
              checked={picked.includes(share.id)}
              aria-describedby="share-amount-{share.id}"
              onchange={(event: Event & { currentTarget: HTMLInputElement }) =>
                toggle(share.id, event.currentTarget.checked)}
            />
            <span id="share-amount-{share.id}" class="text-sm whitespace-nowrap tabular-nums">
              {format.amount(share.amount)}
            </span>
          </div>
        {/each}
        {#if errors.shares}
          <Message tone="danger" id="invoice-shares-error">{errors.shares}</Message>
        {/if}
      </fieldset>
      <input type="hidden" name="shares" value={JSON.stringify(chosen.map((share) => share.id))} />
      <Field label={$content.file} hint={$content.fileHint} error={errors.file}>
        <FileInput
          name="file"
          accept="image/*,.heic,application/pdf"
          required
          buttonLabel={$content.fileInput.choose}
          emptyText={$content.fileInput.none}
          clearLabel={$content.fileInput.clear}
          bind:this={fileInput}
        />
      </Field>
      <p class="flex items-baseline justify-between gap-3 text-sm">
        <span class="text-muted">{$content.amount}</span>
        <output class="text-lg font-semibold tabular-nums">{format.amount(sumOf(chosen))}</output>
      </p>
      {#if errors._}
        <Message tone="danger">{errors._}</Message>
      {/if}
    </SectionForm>
  {/if}
</section>
