<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gaffa/ui/Button.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { statusChange } from "./statusChange";

  let {
    kind,
    emphasis = false,
    open = $bindable(false),
    class: className,
  }: { kind: "decline" | "cancel"; emphasis?: boolean; open?: boolean; class?: string } = $props();

  let pending = $state(false);

  const content = useIntlayer("CloseGigButton");
  const texts = $derived($content[kind]);
  const variant = $derived(kind === "cancel" || emphasis ? "danger" : "subtle");
</script>

<Button {variant} size="md" class={className} onclick={() => (open = true)}>
  {emphasis ? texts.submit : texts.trigger}
</Button>

<Dialog bind:open title={texts.question.value}>
  <form
    method="POST"
    action="?/{kind}"
    class="flex flex-col gap-5"
    {@attach enhance(
      statusChange((busy) => {
        pending = busy;
        open = busy;
      }),
    )}
  >
    <p class="text-sm text-muted">{texts.hint}</p>
    <Field label={$content.reason}>
      <Textarea name="reason" rows={3} maxlength={5000} />
    </Field>
    <div class="flex justify-end gap-2">
      <Button onclick={() => (open = false)}>{$content.back}</Button>
      <Button type="submit" variant="danger" disabled={pending} aria-busy={pending}>
        {texts.submit}
      </Button>
    </div>
  </form>
</Dialog>
