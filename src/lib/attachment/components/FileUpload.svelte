<script lang="ts">
  import { invalidateAll } from "$app/navigation";
  import { button } from "@gaffa/ui/button.js";
  import Button from "@gaffa/ui/Button.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import { Camera, FileUp, Upload, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { AttachmentKind } from "#lib/enums.js";
  import type { ValidationMessage } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { fileProblem, guessAttachmentKind } from "../attachment";
  import { postUpload, uploadError } from "../upload";
  import type { SendUpload } from "../upload";
  import FileTile from "./FileTile.svelte";

  type Staged = {
    key: number;
    file: File;
    kind: AttachmentKind;
    problem: ValidationMessage | undefined;
    error?: string;
  };

  let { send = postUpload }: { send?: SendUpload } = $props();

  const content = useIntlayer("FileUpload");
  const format = useFormat();

  let staged = $state<Staged[]>([]);
  let dragging = $state(false);
  let uploading = $state(false);
  let uploaded = $state(0);
  let nextKey = 0;

  const valid = $derived(staged.filter((item) => item.problem === undefined));
  const kindOptions = $derived(
    Object.fromEntries(Object.entries($content.kind).map(([key, label]) => [key, label.value])),
  );

  function add(files: FileList | null | undefined) {
    for (const file of files ?? []) {
      staged.push({
        key: nextKey++,
        file,
        kind: guessAttachmentKind(file.name),
        problem: fileProblem(file),
      });
    }
  }

  function picked(event: Event & { currentTarget: HTMLInputElement }) {
    add(event.currentTarget.files);
    event.currentTarget.value = "";
  }

  function left(event: DragEvent & { currentTarget: HTMLElement }) {
    if (
      !(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))
    ) {
      dragging = false;
    }
  }

  function dropped(event: DragEvent) {
    event.preventDefault();
    dragging = false;
    add(event.dataTransfer?.files);
  }

  async function uploadOne(item: Staged) {
    const body = new FormData();
    body.set("kind", item.kind);
    body.set("file", item.file);
    const result = await send(body);
    if (result.type === "success") {
      staged = staged.filter((other) => other.key !== item.key);
    } else {
      item.error = uploadError(result) ?? $content.uploadFailed.value;
    }
  }

  async function upload() {
    uploading = true;
    const before = valid.length;
    try {
      for (const item of valid) {
        // oxlint-disable-next-line no-await-in-loop -- one file per request keeps the body under the limit (ADR-0012)
        await uploadOne(item);
      }
    } finally {
      uploaded = before - valid.length;
      uploading = false;
      await invalidateAll();
    }
  }
</script>

{#if allowed("edit")}
  <div class="flex flex-col gap-4">
    <div
      role="group"
      aria-label={$content.dropHint.value}
      class={[
        "hidden flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 rounded-xl border-2 border-dashed p-4 text-center text-sm transition-colors sm:flex",
        dragging ? "border-accent bg-accent-soft" : "border-border",
      ]}
      ondragover={(event) => {
        event.preventDefault();
        dragging = true;
      }}
      ondragleave={left}
      ondrop={dropped}
    >
      {#if dragging}
        <span class="font-medium">{$content.dropNow}</span>
      {:else}
        <Upload class="size-5 text-muted" />
        <span>{$content.dropHint}</span>
        <label class={button({ variant: "secondary", size: "md" })}>
          {$content.choose}
          <input type="file" multiple class="sr-only" onchange={picked} />
        </label>
        <span class="basis-full text-xs text-muted">{$content.allowed}</span>
      {/if}
    </div>
    <div class="flex gap-2 sm:hidden">
      <label class={button({ variant: "secondary", size: "lg", class: "flex-1" })}>
        <FileUp />
        {$content.file}
        <input type="file" multiple class="sr-only" onchange={picked} />
      </label>
      <label class={button({ variant: "secondary", size: "lg", class: "flex-1" })}>
        <Camera />
        {$content.photo}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          class="sr-only"
          onchange={picked}
        />
      </label>
    </div>

    <p role="status" class="sr-only">
      {#if uploaded > 0 && !uploading}{$content.uploaded({ count: uploaded })}{/if}
    </p>

    {#if staged.length > 0}
      <div class="flex flex-col">
        <h3 class="text-xs font-semibold tracking-wide text-muted uppercase">{$content.ready}</h3>
        <ul class="flex flex-col">
          {#each staged as item (item.key)}
            {const message = $derived(
              item.problem ? $content.problems[item.problem].value : item.error,
            )}
            <li
              class="flex min-h-16 flex-wrap items-center gap-x-3.5 gap-y-2 border-b border-border py-2"
            >
              <FileTile name={item.file.name} />
              <span class="flex min-w-0 flex-1 flex-col gap-1">
                <span class="truncate font-medium">{item.file.name}</span>
                <span class="text-xs text-muted tabular-nums">
                  {format.fileSize(item.file.size)}
                </span>
                {#if message}
                  <Message tone="danger" class="text-xs font-semibold">{message}</Message>
                {/if}
              </span>
              {#if item.problem === undefined}
                <Select
                  aria-label={$content.kindOf({ name: item.file.name }).value}
                  class="order-last w-full sm:order-none sm:w-36"
                  options={kindOptions}
                  bind:value={item.kind}
                  onchange={() => (item.error = undefined)}
                />
              {/if}
              <IconButton
                label={$content.remove({ name: item.file.name }).value}
                disabled={uploading}
                onclick={() => (staged = staged.filter((other) => other.key !== item.key))}
              >
                <X />
              </IconButton>
            </li>
          {/each}
        </ul>
        <div class="flex flex-wrap items-center justify-end gap-2 pt-4">
          <span class="mr-auto text-xs text-muted">{$content.kindHint}</span>
          <Button disabled={uploading} onclick={() => (staged = [])}>{$content.cancel}</Button>
          <Button
            variant="primary"
            disabled={valid.length === 0}
            loading={uploading}
            onclick={upload}
          >
            {$content.upload({ count: valid.length })}
          </Button>
        </div>
      </div>
    {/if}
  </div>
{/if}
