<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { Plus, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { filledDates } from "../booking";
  import type { BookingOption } from "../booking.types";
  import { dateHint } from "../dateHint";

  let {
    options,
    dates = $bindable([""]),
    error,
    support = false,
  }: { options: BookingOption[]; dates?: string[]; error?: string; support?: boolean } = $props();

  const content = useIntlayer("RequestDates");
  const hints = $derived(dates.map((date) => dateHint(options, date)));
</script>

<fieldset class="flex flex-col gap-2">
  <Label as="legend" class="mb-2">{$content.dates}</Label>
  {#each dates as _, index (index)}
    {@const hint = hints[index]}
    <div class="flex flex-col gap-1">
      <div class="flex items-center gap-2">
        <Input
          type="date"
          aria-label={$content.dateLabel({ number: index + 1 })}
          bind:value={dates[index]}
          class="flex-1"
        />
        {#if dates.length > 1}
          <IconButton
            label={$content.removeDate({ number: index + 1 })}
            onclick={() => dates.splice(index, 1)}
          >
            <X />
          </IconButton>
        {/if}
      </div>
      {#if hint}
        <p class="flex flex-wrap gap-x-3 text-xs text-warning">
          {#if hint.options > 0}<span>{$content.otherOptions({ count: hint.options })}</span>{/if}
          {#if hint.confirmed !== null}
            <span>{$content.confirmedOnDate({ title: hint.confirmed })}</span>
          {/if}
        </p>
      {/if}
    </div>
  {/each}
  <Button variant="subtle" size="sm" class="self-start" onclick={() => dates.push("")}>
    <Plus />
    {$content.addDate}
  </Button>
  <p class="text-xs text-muted">{support ? $content.supportHint : $content.hint}</p>
  {#if error}
    <Message tone="danger">{error}</Message>
  {/if}
  <input type="hidden" name="dates" value={JSON.stringify(filledDates(dates))} />
</fieldset>
