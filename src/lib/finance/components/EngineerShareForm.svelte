<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import { fieldFailure } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";

  let {
    id,
    name,
    share,
    error,
    onanswered,
    onsaved,
  }: {
    id: UserId;
    name: string;
    share: number | null;
    error: string | undefined;
    onanswered: (refusal: string | undefined) => void;
    onsaved: () => void;
  } = $props();

  const content = useIntlayer("EngineerShareForm");
  const format = useFormat();

  let status = $state<"idle" | "saving" | "saved">("idle");
  let timer: ReturnType<typeof setTimeout> | undefined;
</script>

<form
  method="POST"
  action="?/engineerShare"
  {@attach enhance(() => {
    status = "saving";
    clearTimeout(timer);
    return async ({ result, update }) => {
      if (result.type !== "error") {
        onanswered(
          result.type === "failure" ? fieldFailure(result.data, "engineerShare") : undefined,
        );
      }
      await update({ reset: false });
      status = result.type === "success" ? "saved" : "idle";
      if (result.type === "success") {
        timer = setTimeout(() => (status = "idle"), 2500);
        onsaved();
      }
    };
  })}
  class="flex flex-col gap-3 border-t border-border pt-4 text-sm"
>
  <input type="hidden" name="engineerId" value={id} />
  <Field label={$content.label({ name }).value} hint={$content.hint.value} {error}>
    <Input name="engineerShare" inputmode="decimal" value={format.number(share)} />
  </Field>
  <div class="flex items-center justify-end gap-3">
    {#if status === "saved"}
      <Message tone="success">{$content.saved}</Message>
    {/if}
    <Button type="submit" size="sm" loading={status === "saving"}>
      {$content.save}<span class="sr-only">: {name}</span>
    </Button>
  </div>
</form>
