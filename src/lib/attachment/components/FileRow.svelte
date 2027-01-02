<script lang="ts">
  import Badge from "@gaffa/ui/Badge.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { Download, Trash2 } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import { enhance } from "#lib/enhance.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { kindTone } from "../attachment";
  import type { Attachment, BandDocument } from "../attachment.types";
  import FileTile from "./FileTile.svelte";

  let {
    file,
    href,
    meta,
    source,
  }: {
    file: Pick<Attachment | BandDocument, "id" | "name" | "kind">;
    href: string;
    meta: string[];
    source?: { label: string; href: string };
  } = $props();

  const content = useIntlayer("FileRow");
</script>

<li class="flex min-h-16 items-center gap-3.5 border-b border-border py-2 last:border-b-0">
  <FileTile name={file.name} />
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
      <MetaLine>
        {#each meta as part, index (index)}
          <MetaItem class="tabular-nums">{part}</MetaItem>
        {/each}
      </MetaLine>
      {#if source}
        <Link href={source.href} variant="accent" class="font-medium">{source.label}</Link>
      {/if}
    </span>
  </span>
  <span class="flex items-center gap-1">
    <IconButton href={`${href}?download`} label={$content.download({ name: file.name }).value}>
      <Download />
    </IconButton>
    {#if !source && allowed("edit")}
      <form method="POST" action="?/deleteFile" {@attach enhance()}>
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
