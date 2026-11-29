<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gaffa/ui/Card.svelte";
  import CardBody from "@gaffa/ui/CardBody.svelte";
  import CardHeader from "@gaffa/ui/CardHeader.svelte";
  import { Paperclip } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import type { AttachmentId, VenueId } from "#lib/ids.js";

  import type { FileOwner } from "../attachment";
  import type { Attachment, BandDocument } from "../attachment.types";
  import FileRow from "./FileRow.svelte";
  import FileUpload from "./FileUpload.svelte";

  let {
    owner,
    files,
    venue,
    bandDocuments = [],
  }: {
    owner: FileOwner;
    files: Attachment[];
    venue?: { id: VenueId; files: Attachment[] };
    bandDocuments?: BandDocument[];
  } = $props();

  const content = useIntlayer("FilesSection");
  const format = useFormat();

  const venueFiles = $derived(venue?.files ?? []);
  const always = $derived(bandDocuments.length + venueFiles.length);
  const grouped = $derived(always > 0);
  const total = $derived(files.length + always);

  function fileHref(fileOwner: FileOwner, fileId: AttachmentId): string {
    return "gigId" in fileOwner
      ? resolve("/gigs/[id]/files/[fileId]", { id: fileOwner.gigId, fileId })
      : resolve("/venues/[id]/files/[fileId]", { id: fileOwner.venueId, fileId });
  }

  const uploaded = (file: Attachment) =>
    [file.uploadedBy, format.dayMonth(file.createdAt)].filter((part) => part !== null).join(" · ");
</script>

{#snippet groupTitle(title: string, count: number)}
  <h3 class="flex gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
    <span>{title}</span><span class="tabular-nums">{count}</span>
  </h3>
{/snippet}

<Card as="section" id="files" class="scroll-mt-24">
  <CardHeader title={$content.title.value} icon={Paperclip}>
    {#snippet actions()}
      <span class="text-sm text-muted tabular-nums">{$content.count({ count: total })}</span>
    {/snippet}
  </CardHeader>
  <CardBody class="flex flex-col gap-5">
    <div class="flex flex-col">
      {#if grouped}
        {@render groupTitle($content.own.value, files.length)}
      {/if}
      {#if files.length === 0}
        <p class="py-2 text-sm text-muted">{$content.empty}</p>
      {:else}
        <ul class="flex flex-col">
          {#each files as file (file.id)}
            <FileRow
              {file}
              href={fileHref(owner, file.id)}
              meta={[format.fileSize(file.size), uploaded(file)]}
            />
          {/each}
        </ul>
      {/if}
    </div>
    {#if grouped}
      <div class="flex flex-col">
        {@render groupTitle($content.always.value, always)}
        <ul class="flex flex-col">
          {#each bandDocuments as document (document.id)}
            <FileRow
              file={document}
              href={resolve("/settings/band-documents/[id]", { id: document.id })}
              meta={[$content.versionOf({ date: format.dayMonth(document.updatedAt) }).value]}
              source={{
                label: $content.bandSource.value,
                href: `${resolve("/settings")}#band-documents`,
              }}
            />
          {/each}
          {#if venue}
            {#each venueFiles as file (file.id)}
              <FileRow
                {file}
                href={fileHref({ venueId: venue.id }, file.id)}
                meta={[uploaded(file)]}
                source={{
                  label: $content.venueSource.value,
                  href: resolve("/venues/[id]", { id: venue.id }),
                }}
              />
            {/each}
          {/if}
        </ul>
      </div>
    {/if}
    <FileUpload />
  </CardBody>
</Card>
