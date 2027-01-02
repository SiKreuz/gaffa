<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import { Receipt } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import type { UserId } from "#lib/ids.js";
  import { currentRoles } from "#lib/user/access.svelte.js";

  import { entryAccess } from "../entryAccess";
  import { receiptDraft } from "../finance";
  import type { OpenEntry } from "../finance";
  import type { ScopedEntry } from "../finance.types";
  import EntryForm from "./EntryForm.svelte";
  import EntryList from "./EntryList.svelte";

  let {
    entries,
    date,
    userId,
    errors,
    locked = false,
    editing = $bindable(false),
  }: {
    entries: ScopedEntry[];
    date: string;
    userId: UserId | undefined;
    errors: Record<string, string>;
    locked?: boolean;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("OwnEntriesSection");

  const access = $derived(entryAccess(currentRoles()));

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
        <EntryList
          {entries}
          label={$content.title.value}
          {access}
          {userId}
          onedit={locked ? undefined : start}
        />
      {/if}
      {#if !locked}
        <div>
          <Button size="sm" onclick={() => start(ownReceipt())}>
            <Receipt />{$content.addExpense}
          </Button>
        </div>
      {/if}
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
