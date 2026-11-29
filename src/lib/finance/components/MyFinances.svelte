<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Combobox from "@gaffa/ui/Combobox.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import Sheet from "@gaffa/ui/Sheet.svelte";
  import { Receipt } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { todayIso } from "#lib/format.js";
  import { sectionErrors } from "#lib/forms.js";
  import type { FormFailure } from "#lib/forms.js";
  import type { GigChoice } from "#lib/gig/gig.types.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { GigId, UserId } from "#lib/ids.js";
  import { currentRole } from "#lib/user/access.svelte.js";

  import { entryAccess } from "../entryAccess";
  import { gigPlace, receiptDraft } from "../finance";
  import type { OwnEntry } from "../finance.types";
  import EntryForm from "./EntryForm.svelte";
  import OwnEntryList from "./OwnEntryList.svelte";

  let {
    entries,
    gigs,
    userId,
    form = null,
  }: {
    entries: OwnEntry[];
    gigs: GigChoice[];
    userId: UserId | undefined;
    form?: Partial<FormFailure> | null;
  } = $props();

  const content = useIntlayer("MyFinances");
  const format = useFormat();

  const access = $derived(entryAccess(currentRole()));
  const errors = $derived(sectionErrors(form, "settlement"));
  const gigOptions = $derived(
    gigs.map((gig) => ({
      value: gig.id,
      label: gigPlace(gig),
      detail: format.date(gig.date),
    })),
  );

  let submitting = $state(false);
  let gigId = $state<GigId | null>(null);
  const draft = $derived(
    receiptDraft(todayIso(), userId === undefined ? null : { id: userId, name: "" }),
  );
</script>

<div class="mx-auto flex max-w-2xl flex-col gap-6">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <PageTitle>{$content.title}</PageTitle>
    <Button variant="primary" onclick={() => (submitting = true)}>
      <Receipt />{$content.submitReceipt}
    </Button>
  </div>

  <section aria-labelledby="mine" class="flex flex-col gap-2">
    <h2 id="mine" class="text-xs font-semibold tracking-wider text-muted uppercase">
      {$content.mine}
    </h2>
    {#if entries.length === 0}
      <p class="text-sm text-muted">{$content.noEntries}</p>
    {:else}
      <OwnEntryList {entries} label={$content.mine.value} {access} {userId} withGig />
    {/if}
  </section>
</div>

{#snippet gigPicker()}
  <Field label={$content.gig} error={errors.gigId}>
    <Combobox
      options={gigOptions}
      bind:value={gigId}
      name="gigId"
      placeholder={$content.pickGig.value}
      searchLabel={$content.searchGig.value}
      emptyText={$content.noGig.value}
      title={$content.pickGig.value}
      closeLabel={$content.close.value}
    />
  </Field>
{/snippet}

<Sheet bind:open={submitting} title={$content.submitReceipt} closeLabel={$content.close}>
  {#if submitting}
    <EntryForm
      {draft}
      {access}
      {userId}
      {errors}
      action="?/submit"
      lead={gigPicker}
      onsaved={() => (submitting = false)}
      oncancel={() => (submitting = false)}
    />
  {/if}
</Sheet>
