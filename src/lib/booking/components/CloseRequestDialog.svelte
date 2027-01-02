<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import RadioCard from "@gaffa/ui/RadioCard.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SaveFailed from "#lib/components/SaveFailed.svelte";
  import { enhance } from "#lib/enhance.js";
  import type { SaveFailure } from "#lib/enhance.js";
  import { requestOutcomes } from "#lib/enums.js";
  import type { RequestOutcome, RequestTarget } from "#lib/enums.js";
  import { failureMessage } from "#lib/forms.js";
  import type { GigId } from "#lib/ids.js";

  let {
    open = $bindable(false),
    outcome = "venueDeclined",
    gigId,
    kind = "venue",
  }: { open?: boolean; outcome?: RequestOutcome; gigId?: GigId; kind?: RequestTarget } = $props();

  const content = useIntlayer("CloseRequestDialog");

  let chosen = $derived<string>(outcome);
  const hints = $derived({
    venueDeclined: $content.outcomeHint.venueDeclined[kind],
    noAnswer: $content.outcomeHint.noAnswer,
    withdrawn: $content.outcomeHint.withdrawn[kind],
  });
  let pending = $state(false);
  let error = $state<string | null>(null);
  let failure = $state<SaveFailure | null>(null);

  function setOpen(value: boolean) {
    open = value;
    if (!value) {
      error = null;
      failure = null;
    }
  }
</script>

<Dialog bind:open={() => open, setOpen} title={$content.title.value}>
  <form
    method="POST"
    action="?/closeRequest"
    class="flex flex-col gap-5"
    {@attach enhance(
      () => {
        pending = true;
        error = null;
        return async ({ result, update }) => {
          await update();
          pending = false;
          setOpen(result.type !== "success");
          error = result.type === "failure" ? failureMessage(result.data) : null;
        };
      },
      { onfailure: (next) => (failure = next) },
    )}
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
          label={$content.outcome[kind][value]}
          description={hints[value]}
        />
      {/each}
    </fieldset>
    <Field label={$content.note}>
      <Textarea name="note" rows={3} maxlength={5000} />
    </Field>
    {#if error}
      <Message tone="danger">{error}</Message>
    {/if}
    <SaveFailed {failure} />
    <div class="flex justify-end gap-2">
      <Button onclick={() => setOpen(false)}>{$content.back}</Button>
      <Button type="submit" variant="danger" loading={pending}>{$content.submit}</Button>
    </div>
  </form>
</Dialog>
