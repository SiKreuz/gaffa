<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import DateInput from "@gaffa/ui/DateInput.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import { useFormat } from "#lib/i18n/context.js";

  import { followUpInWeeks, followUpWeeks } from "../booking";

  let {
    followUpOn,
    lastDay,
    today,
    error,
    onclose,
  }: {
    followUpOn: string | null;
    lastDay: string;
    today: string;
    error?: string;
    onclose: () => void;
  } = $props();

  const content = useIntlayer("FollowUpForm");
  const format = useFormat();

  let value = $derived(followUpOn ?? "");
  let saving = $state(false);

  function focusDate(form: HTMLFormElement) {
    form.querySelector("input")?.focus();
  }
</script>

<form
  {@attach focusDate}
  method="POST"
  action="?/followUpOn"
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
    hint={$content.hint({ date: format.date(lastDay) })}
    {error}
    class="max-w-xs"
  >
    <DateInput name="followUpOn" bind:value min={today} max={lastDay} />
  </Field>
  <div class="flex flex-wrap gap-2">
    {#each followUpWeeks as weeks (weeks)}
      <Button
        size="sm"
        variant="subtle"
        onclick={() => (value = followUpInWeeks({ today, until: lastDay, weeks }))}
      >
        {$content.inWeeks({ count: weeks })}
      </Button>
    {/each}
  </div>
  <div class="flex justify-end gap-2">
    <Button size="md" onclick={onclose}>{$content.cancel}</Button>
    <Button type="submit" size="md" variant="primary" loading={saving}>
      {$content.save}
    </Button>
  </div>
</form>
