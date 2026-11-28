<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import type { ComboboxCreate } from "@gaffa/ui/combobox.js";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { untrack } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { formError } from "#lib/quickCreate.js";
  import type { Created, QuickCreate } from "#lib/quickCreate.js";

  export type QuickCreateField = {
    key: string;
    label: string;
    inputmode?: "url";
    type?: "date";
    placeholder?: string;
  };

  let {
    step,
    title,
    hint,
    fields,
    quickCreate,
    oncreated,
  }: {
    step: ComboboxCreate<string>;
    title: string;
    hint?: string;
    fields: QuickCreateField[];
    quickCreate: QuickCreate;
    oncreated: (created: Created) => void;
  } = $props();

  const content = useIntlayer("QuickCreateForm");
  const titleId = $props.id();
  const values: Record<string, string> = $state(
    untrack(() => ({
      name: step.query,
      ...Object.fromEntries(fields.map((field) => [field.key, ""])),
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
      <Input
        type={field.type}
        inputmode={field.inputmode}
        placeholder={field.placeholder}
        bind:value={values[field.key]}
        onkeydown={submitOnEnter}
        autocomplete="off"
      />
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
