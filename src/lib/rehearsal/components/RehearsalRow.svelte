<script lang="ts">
  import { enhance } from "$app/forms";
  import Badge from "@gigorga/ui/Badge.svelte";
  import Button from "@gigorga/ui/Button.svelte";
  import IconButton from "@gigorga/ui/IconButton.svelte";
  import { FileText, MapPin, Pencil, RotateCcw, Trash2 } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { Rehearsal } from "../rehearsal.types";
  import RehearsalFields from "./RehearsalFields.svelte";

  let {
    rehearsal,
    errors,
    editing = $bindable(false),
  }: { rehearsal: Rehearsal; errors: Record<string, string>; editing?: boolean } = $props();

  const content = useIntlayer("RehearsalRow");
  const format = useFormat();

  const tile = $derived(format.dateTile(rehearsal.date));
  const longDate = $derived(format.longDate(rehearsal.date));

  let returnFocus = false;

  function finishEditing() {
    returnFocus = true;
    editing = false;
  }

  function focusOnReturn(button: HTMLElement) {
    if (returnFocus) {
      returnFocus = false;
      button.focus();
    }
  }

  function focusFirstField(editor: HTMLElement) {
    editor.querySelector<HTMLInputElement>("input:not([type=hidden])")?.focus();
  }
</script>

{#if editing}
  <div {@attach focusFirstField}>
    <SectionForm action="?/update" onsaved={finishEditing} oncancel={finishEditing}>
      <input type="hidden" name="id" value={rehearsal.id} />
      <RehearsalFields {rehearsal} {errors} />
      {#snippet extra()}
        <div class="mr-auto flex flex-wrap gap-2">
          {#if !rehearsal.cancelled}
            <Button type="submit" size="md" formaction="?/cancel" formnovalidate>
              {$content.cancelRehearsal}
            </Button>
          {/if}
          <ConfirmButton
            message={$content.confirmDelete({ date: format.date(rehearsal.date) })}
            label={$content.delete}
            formaction="?/delete"
          >
            <Trash2 />
          </ConfirmButton>
        </div>
      {/snippet}
    </SectionForm>
  </div>
{:else}
  <div
    class="grid grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-4 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto]"
  >
    <time
      datetime={rehearsal.date}
      aria-hidden="true"
      class={[
        "flex h-15 flex-col items-center justify-center rounded-xl bg-surface-2 leading-tight",
        rehearsal.cancelled && "text-muted",
      ]}
    >
      <span class="text-xs font-semibold text-muted uppercase">{tile.weekday}</span>
      <span class="text-xl font-bold tabular-nums">{tile.day}</span>
      <span class="text-xs font-semibold text-muted uppercase">{tile.month}</span>
    </time>
    <div class="flex min-w-0 flex-col gap-1.5">
      <div class="flex flex-wrap items-center gap-2">
        <h3
          class={["font-semibold tabular-nums", rehearsal.cancelled && "text-muted line-through"]}
        >
          <span class="sr-only">{longDate},</span>
          {rehearsal.start}–{rehearsal.end}
        </h3>
        {#if rehearsal.cancelled}
          <Badge tone="danger">{$content.cancelled}</Badge>
        {/if}
      </div>
      {#if rehearsal.place}
        <p class="flex items-center gap-1.5 text-sm text-muted">
          <MapPin class="size-3.5 shrink-0" />{rehearsal.place}
        </p>
      {/if}
      {#if rehearsal.notes}
        <p class="flex items-center gap-1.5 text-sm text-muted">
          <FileText class="size-3.5 shrink-0" />{rehearsal.notes}
        </p>
      {/if}
    </div>
    {#if allowed("edit")}
      <div class="col-start-2 flex items-center gap-2 sm:col-start-3">
        {#if rehearsal.cancelled}
          <form method="POST" action="?/reinstate" use:enhance>
            <input type="hidden" name="id" value={rehearsal.id} />
            <Button type="submit" size="sm"><RotateCcw />{$content.reinstate}</Button>
          </form>
        {/if}
        <IconButton
          {@attach focusOnReturn}
          label={$content.editRehearsal({ date: longDate })}
          onclick={() => (editing = true)}
        >
          <Pencil />
        </IconButton>
      </div>
    {/if}
  </div>
{/if}
