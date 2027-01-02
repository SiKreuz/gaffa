<script lang="ts">
  import type { SubmitFunction } from "$app/forms";
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import { button } from "@gaffa/ui/button.js";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Switch from "@gaffa/ui/Switch.svelte";
  import { Download, Trash2, Upload } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import { enhance } from "#lib/enhance.js";
  import type { ValidationMessage } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { fileProblem } from "../attachment";
  import type { BandDocument } from "../attachment.types";
  import FileTile from "./FileTile.svelte";

  let { document, error }: { document: BandDocument; error?: string } = $props();

  const content = useIntlayer("BandDocumentRow");
  const format = useFormat();

  let problem = $state<ValidationMessage>();

  const href = $derived(resolve("/settings/band-documents/[id]", { id: document.id }));
  const shownError = $derived(problem ? $content.problems[problem].value : error);

  const toggle: SubmitFunction =
    ({ formElement }) =>
    async ({ result, update }) => {
      await update({ reset: false });
      const box = formElement.elements.namedItem("onEveryGig");
      if (result.type !== "success" && box instanceof HTMLInputElement) {
        box.checked = document.onEveryGig;
      }
    };

  function newVersion(event: Event & { currentTarget: HTMLInputElement }) {
    const file = event.currentTarget.files?.[0];
    problem = file && fileProblem(file, { allowZip: true });
    if (file && problem === undefined) {
      event.currentTarget.form?.requestSubmit();
    }
  }
</script>

<li class="flex flex-wrap items-center gap-x-3.5 gap-y-2 border-b border-border py-3">
  <FileTile name={document.name} />
  <span class="flex min-w-0 flex-1 flex-col gap-1">
    <Link {href} target="_blank" variant="quiet" class="font-medium">{document.title}</Link>
    <span class="text-xs text-muted tabular-nums">
      {[
        document.name,
        format.fileSize(document.size),
        $content.version({
          version: document.version,
          date: format.dayMonthYear(document.updatedAt),
        }).value,
      ].join(" · ")}
    </span>
    {#if shownError}<Message tone="danger">{shownError}</Message>{/if}
  </span>
  <span class="flex flex-wrap items-center gap-1">
    {#if allowed("edit")}
      <form method="POST" action="?/toggleBandDocument" {@attach enhance(toggle, { repeat: true })}>
        <input type="hidden" name="id" value={document.id} />
        <Switch
          name="onEveryGig"
          label={$content.onEveryGig.value}
          aria-label={$content.onEveryGigOf({ title: document.title }).value}
          checked={document.onEveryGig}
          class="mr-2"
          onchange={(event: Event & { currentTarget: HTMLInputElement }) =>
            event.currentTarget.form?.requestSubmit()}
        />
      </form>
      <form
        method="POST"
        action="?/replaceBandDocument"
        enctype="multipart/form-data"
        {@attach enhance(undefined, { repeat: true })}
      >
        <input type="hidden" name="id" value={document.id} />
        <label class={button({ variant: "secondary", size: "md" })}>
          <Upload />
          {$content.newVersion}
          <input
            type="file"
            name="file"
            class="sr-only"
            aria-label={$content.newVersionOf({ title: document.title }).value}
            onclick={(event) => (event.currentTarget.value = "")}
            onchange={newVersion}
          />
        </label>
      </form>
    {:else if document.onEveryGig}
      <Badge tone="accent">{$content.onEveryGig}</Badge>
    {/if}
    <IconButton
      href={`${href}?download`}
      label={$content.download({ title: document.title }).value}
    >
      <Download />
    </IconButton>
    {#if allowed("edit")}
      <form method="POST" action="?/deleteBandDocument" {@attach enhance()}>
        <input type="hidden" name="id" value={document.id} />
        <ConfirmButton
          message={$content.confirmDelete({ title: document.title }).value}
          label={$content.remove({ title: document.title }).value}
        >
          <Trash2 />
        </ConfirmButton>
      </form>
    {/if}
  </span>
</li>
