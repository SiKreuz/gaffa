<script lang="ts">
  import { enhance } from "$app/forms";
  import Badge from "@gigorga/ui/Badge.svelte";
  import IconButton from "@gigorga/ui/IconButton.svelte";
  import Link from "@gigorga/ui/Link.svelte";
  import { Download, Trash2 } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { fileTile, fileTypeLabel, kindTone } from "../attachment";
  import type { Attachment } from "../attachment.types";

  let { file, href }: { file: Attachment; href: string } = $props();

  const content = useIntlayer("FileRow");
  const format = useFormat();

  const tile = $derived(fileTile(file.name));
  const uploaded = $derived(
    [file.uploadedBy, format.dayMonth(file.createdAt)].filter(Boolean).join(" · "),
  );
</script>

<li class="flex min-h-16 items-center gap-3.5 border-b border-border py-2 last:border-b-0">
  <span
    aria-hidden="true"
    class={[
      "flex size-10 shrink-0 items-center justify-center rounded-lg text-[0.65rem] font-bold tracking-wide",
      tile === "pdf" && "bg-danger-soft text-danger",
      tile === "image" && "bg-accent-soft text-accent",
      tile === "document" && "bg-surface-2 text-muted",
    ]}
  >
    {fileTypeLabel(file.name)}
  </span>
  <span class="flex min-w-0 flex-1 flex-col gap-1">
    <Link
      {href}
      target="_blank"
      variant="quiet"
      class="truncate font-medium"
      title={$content.open.value}
    >
      {file.name}
    </Link>
    <span class="flex flex-wrap items-center gap-2 text-xs text-muted">
      <Badge tone={kindTone(file.kind)}>{$content.kind[file.kind]}</Badge>
      <span class="tabular-nums">{format.fileSize(file.size)}</span>
      <span aria-hidden="true">·</span>
      <span>{uploaded}</span>
    </span>
  </span>
  <span class="flex items-center gap-1">
    <IconButton href={`${href}?download`} label={$content.download({ name: file.name }).value}>
      <Download />
    </IconButton>
    {#if allowed("edit")}
      <form method="POST" action="?/deleteFile" use:enhance>
        <input type="hidden" name="id" value={file.id} />
        <ConfirmButton
          message={$content.confirmRemove({ name: file.name }).value}
          label={$content.remove({ name: file.name }).value}
        >
          <Trash2 />
        </ConfirmButton>
      </form>
    {/if}
  </span>
</li>
