<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gigorga/ui/Card.svelte";
  import CardBody from "@gigorga/ui/CardBody.svelte";
  import CardHeader from "@gigorga/ui/CardHeader.svelte";
  import { Paperclip } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { Attachment } from "../attachment.types";
  import FileRow from "./FileRow.svelte";

  let { gigId, files }: { gigId: string; files: Attachment[] } = $props();

  const content = useIntlayer("FilesSection");
</script>

<Card as="section" id="files" class="scroll-mt-24">
  <CardHeader title={$content.title.value} icon={Paperclip}>
    {#snippet actions()}
      <span class="text-sm text-muted tabular-nums">{$content.count({ count: files.length })}</span>
    {/snippet}
  </CardHeader>
  <CardBody>
    {#if files.length === 0}
      <p class="text-sm text-muted">{$content.empty}</p>
    {:else}
      <ul class="flex flex-col">
        {#each files as file (file.id)}
          <FileRow
            {file}
            href={resolve("/gigs/[id]/files/[fileId]", { id: gigId, fileId: file.id })}
          />
        {/each}
      </ul>
    {/if}
  </CardBody>
</Card>
