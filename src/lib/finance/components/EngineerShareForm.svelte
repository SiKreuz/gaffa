<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import { useFormat } from "#lib/i18n/context.js";

  let {
    name,
    share,
    error,
    onsaved,
  }: {
    name: string;
    share: number | null;
    error: string | undefined;
    onsaved: () => void;
  } = $props();

  const content = useIntlayer("EngineerShareForm");
  const format = useFormat();

  let saving = $state(false);
</script>

<form
  method="POST"
  action="?/engineerShare"
  {@attach enhance(() => {
    saving = true;
    return async ({ result, update }) => {
      await update({ reset: false });
      saving = false;
      if (result.type === "success") {
        onsaved();
      }
    };
  })}
  class="flex flex-col gap-3 border-t border-border pt-4 text-sm"
>
  <Field label={$content.label({ name }).value} hint={$content.hint.value} {error}>
    <Input name="engineerShare" inputmode="decimal" value={format.number(share)} />
  </Field>
  <Button type="submit" size="sm" class="self-end" loading={saving}>{$content.save}</Button>
</form>
