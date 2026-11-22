<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gaffa/ui/Button.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import RadioCard from "@gaffa/ui/RadioCard.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { requestOutcomes } from "#lib/enums.js";
  import type { RequestOutcome } from "#lib/enums.js";

  let {
    open = $bindable(false),
    outcome = "venueDeclined",
    gigId,
  }: { open?: boolean; outcome?: RequestOutcome; gigId?: string } = $props();

  const content = useIntlayer("CloseRequestDialog");

  let chosen = $derived<string>(outcome);
  let pending = $state(false);
</script>

<Dialog bind:open title={$content.title.value}>
  <form
    method="POST"
    action="?/closeRequest"
    class="flex flex-col gap-5"
    use:enhance={() => {
      pending = true;
      return async ({ result, update }) => {
        await update();
        pending = false;
        open = result.type !== "success";
      };
    }}
  >
    {#if gigId}
      <input type="hidden" name="id" value={gigId} />
    {/if}
    <fieldset class="flex flex-col gap-2">
      <Label as="legend" class="mb-2">{$content.outcomeLegend}</Label>
      {#each requestOutcomes as value (value)}
        <RadioCard
          name="outcome"
          {value}
          bind:group={chosen}
          label={$content.outcome[value]}
          description={$content.outcomeHint[value]}
        />
      {/each}
    </fieldset>
    <Field label={$content.note}>
      <Textarea name="note" rows={3} maxlength={5000} />
    </Field>
    <div class="flex justify-end gap-2">
      <Button onclick={() => (open = false)}>{$content.back}</Button>
      <Button type="submit" variant="danger" loading={pending}>{$content.submit}</Button>
    </div>
  </form>
</Dialog>
