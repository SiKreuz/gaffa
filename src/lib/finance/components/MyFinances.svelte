<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import Sheet from "@gaffa/ui/Sheet.svelte";
  import { Plus, Receipt } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { todayIso } from "#lib/format.js";
  import { sectionErrors } from "#lib/forms.js";
  import type { FormFailure } from "#lib/forms.js";
  import type { GigChoice } from "#lib/gig/gig.types.js";
  import type { UserId } from "#lib/ids.js";
  import type { Tour } from "#lib/tour/tour.types.js";
  import { allowed, currentRoles } from "#lib/user/access.svelte.js";

  import { entryAccess } from "../entryAccess";
  import { entryScopeKinds, scopeFields } from "../entryScope";
  import { receiptDraft } from "../finance";
  import type { FinanceView, OpenEntry } from "../finance";
  import type { ScopedEntry, SuggestedScope } from "../finance.types";
  import AllEntries from "./AllEntries.svelte";
  import EntryForm from "./EntryForm.svelte";
  import EntryList from "./EntryList.svelte";
  import EntryScopePicker from "./EntryScopePicker.svelte";
  import FinanceViews from "./FinanceViews.svelte";

  let {
    entries,
    everyone,
    todoOpen = null,
    view,
    gigs,
    suggested = null,
    tours,
    people,
    userId,
    form = null,
  }: {
    entries: ScopedEntry[];
    everyone: ScopedEntry[] | null;
    todoOpen?: number | null;
    view: FinanceView;
    gigs: GigChoice[];
    suggested?: SuggestedScope | null;
    tours: Tour[];
    people: NonNullable<ScopedEntry["heldBy"]>[];
    userId: UserId | undefined;
    form?: (Partial<FormFailure> & { bookedCleared?: boolean }) | null;
  } = $props();

  const content = useIntlayer("MyFinances");

  const access = $derived(entryAccess(currentRoles()));
  const keepsBooks = $derived(access === "all");
  const errors = $derived(sectionErrors(form, "settlement"));
  const scopes = $derived(
    access === "paidByMe" ? entryScopeKinds.filter((kind) => kind !== "band") : entryScopeKinds,
  );

  let open = $state<OpenEntry | null>(null);
  let editing = $state<ScopedEntry | null>(null);

  const sheetTitle = $derived.by(() => {
    if (editing !== null) {
      return $content.editEntry;
    }
    return keepsBooks ? $content.addEntry : $content.addExpense;
  });

  function startNew() {
    editing = null;
    open = keepsBooks
      ? { ...receiptDraft(todayIso(), null), category: "other" }
      : receiptDraft(todayIso(), userId === undefined ? null : { id: userId, name: "" });
  }

  function startEdit(entry: ScopedEntry) {
    editing = entry;
    open = entry;
  }

  function close() {
    open = null;
    editing = null;
  }

  function keepOpen(shown: boolean) {
    if (!shown) {
      close();
    }
  }
</script>

<div class="flex flex-col gap-6">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <PageTitle>{$content.title}</PageTitle>
    <Button variant="primary" size="xl" class="w-full sm:w-auto" onclick={startNew}>
      {#if keepsBooks}
        <Plus />{$content.addEntry}
      {:else}
        <Receipt />{$content.addExpense}
      {/if}
    </Button>
  </div>

  {#if allowed("band")}
    <FinanceViews {view} {todoOpen} />
  {/if}

  {#if form?.bookedCleared}
    <Message tone="warning">{$content.bookedCleared}</Message>
  {/if}

  {#if view === "all" && everyone !== null}
    <AllEntries entries={everyone} {access} {userId} onedit={startEdit} />
  {:else if view === "mine"}
    <section aria-labelledby="mine" class="flex flex-col gap-2">
      <h2 id="mine" class="text-xs font-semibold tracking-wider text-muted uppercase">
        {$content.mine}
      </h2>
      {#if entries.length === 0}
        <p class="text-sm text-muted">{$content.noEntries}</p>
      {:else}
        <EntryList
          {entries}
          label={$content.mine.value}
          {access}
          {userId}
          withScope
          onedit={startEdit}
        />
      {/if}
    </section>
  {/if}
</div>

{#snippet scopePicker()}
  <EntryScopePicker {scopes} {gigs} {tours} {errors} {suggested} />
{/snippet}

{#snippet fixedScope()}
  {#if editing}
    {@const fields = scopeFields(editing.scope)}
    <input type="hidden" name="scope" value={fields.scope} />
    <input type="hidden" name="gigId" value={fields.gigId} />
    <input type="hidden" name="tourId" value={fields.tourId} />
  {/if}
{/snippet}

<Sheet bind:open={() => open !== null, keepOpen} title={sheetTitle} closeLabel={$content.close}>
  {#if open}
    {#key open}
      <EntryForm
        draft={open}
        {access}
        {userId}
        {people}
        {errors}
        lead={editing === null ? scopePicker : fixedScope}
        onsaved={close}
        oncancel={close}
      />
    {/key}
  {/if}
</Sheet>
