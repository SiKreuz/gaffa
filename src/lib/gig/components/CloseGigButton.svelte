<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gigorga/ui/Button.svelte";
  import Dialog from "@gigorga/ui/Dialog.svelte";
  import Field from "@gigorga/ui/Field.svelte";
  import Textarea from "@gigorga/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { statusChange } from "./statusChange";

  let { kind, emphasis = false }: { kind: "decline" | "cancel"; emphasis?: boolean } = $props();

  let open = $state(false);
  let pending = $state(false);

  const content = useIntlayer("CloseGigButton");
  const texts = $derived($content[kind]);
  const variant = $derived(kind === "cancel" || emphasis ? "danger" : "subtle");
</script>

<Button {variant} size="md" onclick={() => (open = true)}>
  {emphasis ? texts.submit : texts.trigger}
</Button>

<Dialog bind:open title={texts.question.value}>
  <form
    method="POST"
    action="?/{kind}"
    class="flex flex-col gap-5"
    use:enhance={statusChange((busy) => {
      pending = busy;
      open = busy;
    })}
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
