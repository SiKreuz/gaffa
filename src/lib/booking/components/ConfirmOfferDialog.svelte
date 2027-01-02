<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SaveFailed from "#lib/components/SaveFailed.svelte";
  import { enhance } from "#lib/enhance.js";
  import type { SaveFailure } from "#lib/enhance.js";
  import { failureMessage } from "#lib/forms.js";

  import type { BookingOption } from "../booking.types";
  import WithdrawOptions from "./WithdrawOptions.svelte";

  let {
    open = $bindable(false),
    date,
    options,
    engineerOpen = false,
  }: {
    open?: boolean;
    date: string;
    options: BookingOption[];
    engineerOpen?: boolean;
  } = $props();

  const content = useIntlayer("ConfirmOfferDialog");

  let selected = $derived(options.map(({ id }) => id));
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

<Dialog bind:open={() => open, setOpen} title={$content.title.value} size="md">
  <form
    method="POST"
    action="?/confirm"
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
    <p class="text-sm text-muted">{$content.intro}</p>
    <WithdrawOptions {date} {options} bind:selected />
    {#if engineerOpen}<p class="text-sm text-warning">{$content.withoutEngineer}</p>{/if}
    {#if error}
      <Message tone="danger">{error}</Message>
    {/if}
    <SaveFailed {failure} />
    <div class="flex justify-end gap-2">
      <Button onclick={() => setOpen(false)}>{$content.cancel}</Button>
      <Button type="submit" variant="primary" loading={pending}>
        {selected.length > 0
          ? $content.confirmWithdrawing({ count: selected.length })
          : $content.confirm}
      </Button>
    </div>
  </form>
</Dialog>
