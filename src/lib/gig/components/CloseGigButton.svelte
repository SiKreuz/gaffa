<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SaveFailed from "#lib/components/SaveFailed.svelte";
  import { enhance } from "#lib/enhance.js";
  import type { SaveFailure } from "#lib/enhance.js";

  import { statusChange } from "./statusChange";

  let {
    kind,
    emphasis = false,
    open = $bindable(false),
    class: className,
  }: { kind: "decline" | "cancel"; emphasis?: boolean; open?: boolean; class?: string } = $props();

  let pending = $state(false);
  let failure = $state<SaveFailure | null>(null);

  const content = useIntlayer("CloseGigButton");
  const texts = $derived($content[kind]);
  const variant = $derived(kind === "cancel" || emphasis ? "danger" : "subtle");

  function setOpen(value: boolean) {
    open = value;
    if (!value) {
      failure = null;
    }
  }
</script>

<Button {variant} size="md" class={className} onclick={() => (open = true)}>
  {emphasis ? texts.submit : texts.trigger}
</Button>

<Dialog bind:open={() => open, setOpen} title={texts.question.value}>
  <form
    method="POST"
    action="?/{kind}"
    class="flex flex-col gap-5"
    {@attach enhance(
      statusChange((busy, outcome) => {
        pending = busy;
        open = busy || outcome === "error";
      }),
      { onfailure: (next) => (failure = next) },
    )}
  >
    <p class="text-sm text-muted">{texts.hint}</p>
    <Field label={$content.reason}>
      <Textarea name="reason" rows={3} maxlength={5000} />
    </Field>
    <SaveFailed {failure} />
    <div class="flex justify-end gap-2">
      <Button onclick={() => setOpen(false)}>{$content.back}</Button>
      <Button type="submit" variant="danger" disabled={pending} aria-busy={pending}>
        {texts.submit}
      </Button>
    </div>
  </form>
</Dialog>
