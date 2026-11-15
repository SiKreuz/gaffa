<script lang="ts">
  import Button from "@gigorga/ui/Button.svelte";
  import Dialog from "@gigorga/ui/Dialog.svelte";
  import Label from "@gigorga/ui/Label.svelte";
  import RadioCard from "@gigorga/ui/RadioCard.svelte";
  import { Trash2 } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import { endBefore } from "../rehearsal";
  import type { Rehearsal, RehearsalSeries } from "../rehearsal.types";

  let { rehearsal, series }: { rehearsal: Rehearsal; series: RehearsalSeries } = $props();

  const content = useIntlayer("SeriesDeleteButton");
  const format = useFormat();

  let open = $state(false);
  let scope = $state("onlyThis");

  const when = $derived(`${format.date(rehearsal.date)} · ${rehearsal.start}–${rehearsal.end}`);
</script>

<Button variant="danger" size="md" onclick={() => (open = true)} aria-label={$content.delete}>
  <Trash2 />
</Button>

<Dialog bind:open title={$content.title}>
  <div class="flex flex-col gap-4">
    <p class="text-sm text-muted">
      {$content.belongsTo({ when, series: $content.every[series.weekday].value })}
    </p>
    <fieldset class="flex flex-col gap-2">
      <Label as="legend" class="mb-2">{$content.scope}</Label>
      <RadioCard
        name="scope"
        value="onlyThis"
        bind:group={scope}
        label={$content.onlyThis}
        description={$content.onlyThisHint}
      />
      <RadioCard
        name="scope"
        value="following"
        bind:group={scope}
        label={$content.following}
        description={$content.followingHint({ date: format.date(endBefore(rehearsal.date)) })}
      />
    </fieldset>
  </div>
  {#snippet actions()}
    <Button onclick={() => (open = false)}>{$content.cancel}</Button>
    <Button
      type="submit"
      variant="danger"
      formaction={scope === "following" ? "?/endSeries" : "?/delete"}
      formnovalidate
      onclick={() => (open = false)}
    >
      {$content.delete}
    </Button>
  {/snippet}
</Dialog>
