<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gaffa/ui/Button.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import FileInput from "@gaffa/ui/FileInput.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import { FileStack, Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SectionCard from "#lib/components/SectionCard.svelte";
  import type { AttachmentKind } from "#lib/enums.js";
  import { sectionErrors } from "#lib/forms.js";
  import type { FormFailure, ValidationMessage } from "#lib/forms.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { baseName, fileProblem, guessAttachmentKind } from "../attachment";
  import type { BandDocument } from "../attachment.types";
  import BandDocumentRow from "./BandDocumentRow.svelte";

  let {
    documents,
    form,
  }: { documents: BandDocument[]; form: Partial<FormFailure> | null | undefined } = $props();

  const content = useIntlayer("BandDocumentsCard");

  let adding = $state(false);
  let title = $state("");
  let kind = $state<AttachmentKind>("other");
  let problem = $state<ValidationMessage>();
  let showErrors = $state(false);

  const addErrors = $derived(showErrors ? sectionErrors(form, "bandDocuments") : {});

  function close() {
    adding = false;
    showErrors = false;
    title = "";
    kind = "other";
    problem = undefined;
  }
  const kindOptions = $derived(
    Object.fromEntries(Object.entries($content.kinds).map(([key, label]) => [key, label.value])),
  );

  function picked(event: Event & { currentTarget: HTMLInputElement }) {
    const file = event.currentTarget.files?.[0];
    if (!file) {
      problem = undefined;
      return;
    }
    kind = guessAttachmentKind(file.name);
    title = kind === "other" ? baseName(file.name) : $content.suggestedTitle[kind].value;
    problem = fileProblem(file, { allowZip: true });
  }
</script>

<SectionCard
  id="band-documents"
  title={$content.title.value}
  icon={FileStack}
  description={$content.hint.value}
>
  <div class="flex flex-col gap-4">
    {#if documents.length === 0}
      {#if !adding}<p class="text-sm text-muted">{$content.empty}</p>{/if}
    {:else}
      <ul class="flex flex-col">
        {#each documents as document (document.id)}
          <BandDocumentRow {document} error={sectionErrors(form, document.id).file} />
        {/each}
      </ul>
      <p class="text-xs text-muted">{$content.offHint}</p>
    {/if}

    {#if allowed("edit")}
      {#if adding}
        <form
          method="POST"
          action="?/addBandDocument"
          enctype="multipart/form-data"
          class="flex flex-col gap-4 rounded-xl border border-accent/40 p-4"
          use:enhance={() =>
            async ({ result, update }) => {
              await update();
              if (result.type === "success") close();
              else showErrors = true;
            }}
        >
          <Field
            label={$content.file.value}
            error={problem ? $content.problems[problem].value : addErrors.file}
          >
            <FileInput
              name="file"
              buttonLabel={$content.fileInput.choose}
              emptyText={$content.fileInput.none}
              clearLabel={$content.fileInput.clear}
              onchange={picked}
            />
          </Field>
          <div class="grid gap-4 sm:grid-cols-[1fr_12rem]">
            <Field label={$content.documentTitle.value} error={addErrors.title}>
              <Input name="title" bind:value={title} />
            </Field>
            <Field label={$content.kind.value}>
              <Select name="kind" options={kindOptions} bind:value={kind} />
            </Field>
          </div>
          <div class="flex justify-end gap-2">
            <Button onclick={close}>{$content.cancel}</Button>
            <Button type="submit" variant="primary" disabled={problem !== undefined}>
              {$content.save}
            </Button>
          </div>
        </form>
      {:else}
        <div>
          <Button onclick={() => (adding = true)}><Plus /> {$content.add}</Button>
        </div>
      {/if}
    {/if}
  </div>
</SectionCard>
