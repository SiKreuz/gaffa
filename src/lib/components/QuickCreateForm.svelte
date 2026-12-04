<script module lang="ts">
  import type { AddressSearch } from "#lib/address/addressSearch.js";

  export type QuickCreateField = {
    key: string;
    label: string;
    inputmode?: "url";
    placeholder?: string;
    kind?: "address" | "date";
    search?: AddressSearch;
  };
</script>

<script lang="ts" generics="Id extends string">
  import Button from "@gaffa/ui/Button.svelte";
  import type { ComboboxCreate } from "@gaffa/ui/combobox.js";
  import DateInput from "@gaffa/ui/DateInput.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { untrack } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { addressFields } from "#lib/address/address.js";
  import type { AddressValue } from "#lib/address/address.types.js";
  import AddressPicker from "#lib/address/components/AddressPicker.svelte";
  import { formError } from "#lib/quickCreate.js";
  import type { Created, QuickCreate } from "#lib/quickCreate.js";

  let {
    step,
    title,
    hint,
    fields,
    quickCreate,
    oncreated,
  }: {
    step: ComboboxCreate<Id>;
    title: string;
    hint?: string;
    fields: QuickCreateField[];
    quickCreate: QuickCreate<Id>;
    oncreated: (created: Created<Id>) => void;
  } = $props();

  const content = useIntlayer("QuickCreateForm");
  const titleId = $props.id();
  const values: Record<string, string> = $state(
    untrack(() => ({
      name: step.query,
      ...Object.fromEntries(
        fields.flatMap((field) =>
          field.kind === "address" ? Object.entries(addressFields(null)) : [[field.key, ""]],
        ),
      ),
    })),
  );
  let errors: Record<string, string> = $state({});
  let failed = $state(false);
  let pending = $state(false);
  const general = $derived(
    failed
      ? formError(errors, ["name", ...fields.map((field) => field.key)], $content.failed.value)
      : undefined,
  );

  async function submit() {
    if (pending) {
      return;
    }
    pending = true;
    const result = await quickCreate(values);
    pending = false;
    if (!result.ok) {
      ({ errors } = result);
      failed = true;
      return;
    }
    oncreated(result.created);
    step.select(result.created.id);
  }

  function pickAddress(address: AddressValue | null) {
    Object.assign(values, addressFields(address));
  }

  async function submitOnEnter(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
      await submit();
    }
  }
</script>

<div role="group" aria-labelledby={titleId} class="flex flex-col gap-3">
  <p id={titleId} class="font-semibold">{title}</p>
  <Field label={$content.name} error={errors.name}>
    <Input bind:value={values.name} onkeydown={submitOnEnter} autocomplete="off" />
  </Field>
  {#each fields as field (field.key)}
    <Field label={field.label} error={errors[field.key]}>
      {#if field.kind === "address"}
        <AddressPicker search={field.search} onchange={pickAddress} />
      {:else if field.kind === "date"}
        <DateInput bind:value={values[field.key]} onkeydown={submitOnEnter} />
      {:else}
        <Input
          inputmode={field.inputmode}
          placeholder={field.placeholder}
          bind:value={values[field.key]}
          onkeydown={submitOnEnter}
          autocomplete="off"
        />
      {/if}
    </Field>
  {/each}
  {#if hint}<p class="text-xs text-muted">{hint}</p>{/if}
  {#if general}<Message tone="danger">{general}</Message>{/if}
  <div class="flex justify-end gap-2">
    <Button size="sm" onclick={step.back}>{$content.cancel}</Button>
    <Button size="sm" variant="primary" loading={pending} onclick={submit}>
      {$content.create}
    </Button>
  </div>
</div>
