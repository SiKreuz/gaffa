<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gigorga/ui/Card.svelte";
  import CardBody from "@gigorga/ui/CardBody.svelte";
  import CardHeader from "@gigorga/ui/CardHeader.svelte";
  import { Paperclip } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { FileOwner } from "../attachment";
  import type { Attachment } from "../attachment.types";
  import FileRow from "./FileRow.svelte";
  import FileUpload from "./FileUpload.svelte";

  let { owner, files }: { owner: FileOwner; files: Attachment[] } = $props();

  function fileHref(fileId: string): string {
    return "gigId" in owner
      ? resolve("/gigs/[id]/files/[fileId]", { id: owner.gigId, fileId })
      : resolve("/venues/[id]/files/[fileId]", { id: owner.venueId, fileId });
  }

  const content = useIntlayer("FilesSection");
</script>

<Card as="section" id="files" class="scroll-mt-24">
  <CardHeader title={$content.title.value} icon={Paperclip}>
    {#snippet actions()}
      <span class="text-sm text-muted tabular-nums">{$content.count({ count: files.length })}</span>
    {/snippet}
  </CardHeader>
  <CardBody class="flex flex-col gap-4">
    {#if files.length === 0}
      <p class="text-sm text-muted">{$content.empty}</p>
    {:else}
      <ul class="flex flex-col">
        {#each files as file (file.id)}
          <FileRow {file} href={fileHref(file.id)} />
        {/each}
      </ul>
    {/if}
    <FileUpload />
  </CardBody>
</Card>
