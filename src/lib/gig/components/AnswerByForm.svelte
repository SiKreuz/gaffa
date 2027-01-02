<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import DateInput from "@gaffa/ui/DateInput.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import { useFormat } from "#lib/i18n/context.js";

  import { shiftAnswerBy } from "../status";

  let {
    answerBy,
    gigDate,
    today,
    error,
    onclose,
  }: {
    answerBy: string | null;
    gigDate: string;
    today: string;
    error?: string;
    onclose: () => void;
  } = $props();

  const content = useIntlayer("AnswerByForm");
  const format = useFormat();

  let value = $derived(answerBy ?? "");
  let saving = $state(false);

  function focusDate(form: HTMLFormElement) {
    form.querySelector("input")?.focus();
  }

  function shift(days: number) {
    value = shiftAnswerBy({ current: value, today, gigDate }, days);
  }
</script>

<form
  {@attach focusDate}
  method="POST"
  action="?/answerBy"
  class="flex flex-col gap-3 rounded-xl bg-surface-2 p-3"
  {@attach enhance(() => {
    saving = true;
    return async ({ result, update }) => {
      await update({ reset: false });
      saving = false;
      if (result.type === "success") {
        onclose();
      }
    };
  })}
>
  <Field
    label={$content.label}
    hint={$content.hint({ date: format.date(gigDate) })}
    {error}
    class="max-w-xs"
  >
    <DateInput name="answerBy" bind:value max={gigDate} />
  </Field>
  <div class="flex flex-wrap gap-2">
    <Button size="sm" variant="subtle" onclick={() => shift(3)}>{$content.plusThreeDays}</Button>
    <Button size="sm" variant="subtle" onclick={() => shift(7)}>{$content.plusWeek}</Button>
    <Button size="sm" variant="subtle" onclick={() => (value = "")}>{$content.noDate}</Button>
  </div>
  <div class="flex justify-end gap-2">
    <Button size="md" onclick={onclose}>{$content.cancel}</Button>
    <Button type="submit" size="md" variant="primary" disabled={saving} aria-busy={saving}>
      {$content.save}
    </Button>
  </div>
</form>
