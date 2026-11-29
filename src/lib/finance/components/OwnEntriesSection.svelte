<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import { Receipt } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import type { UserId } from "#lib/ids.js";
  import { currentRole } from "#lib/user/access.svelte.js";

  import { entryAccess } from "../entryAccess";
  import { receiptDraft } from "../finance";
  import type { OpenEntry } from "../finance";
  import type { OwnEntry } from "../finance.types";
  import EntryForm from "./EntryForm.svelte";
  import OwnEntryList from "./OwnEntryList.svelte";

  let {
    entries,
    date,
    userId,
    errors,
    editing = $bindable(false),
  }: {
    entries: OwnEntry[];
    date: string;
    userId: UserId | undefined;
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("OwnEntriesSection");

  const access = $derived(entryAccess(currentRole()));

  let open = $state<OpenEntry | null>(null);

  function start(entry: OpenEntry) {
    open = entry;
    editing = true;
  }

  function close() {
    open = null;
    editing = false;
  }

  const ownReceipt = () =>
    receiptDraft(date, userId === undefined ? null : { id: userId, name: "" });
</script>

<Section id="settlement" title={$content.title} icon={Receipt} editable={false} bind:editing>
  {#snippet summary()}
    <div class="flex flex-col gap-4">
      {#if entries.length === 0}
        <p class="text-sm text-muted">{$content.noEntries}</p>
      {:else}
        <OwnEntryList {entries} label={$content.title.value} {access} {userId} onedit={start} />
      {/if}
      <div>
        <Button size="sm" onclick={() => start(ownReceipt())}>
          <Receipt />{$content.submitReceipt}
        </Button>
      </div>
    </div>
  {/snippet}
  {#snippet form()}
    {#if open}
      {#key open}
        <EntryForm draft={open} {access} {userId} {errors} onsaved={close} oncancel={close} />
      {/key}
    {/if}
  {/snippet}
</Section>
