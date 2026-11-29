<script lang="ts">
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import type { GigId } from "#lib/ids.js";

  import type { BookingOption } from "../booking.types";
  import { optionPlace } from "../options";

  let {
    date,
    options,
    selected = $bindable([]),
  }: { date: string; options: BookingOption[]; selected?: GigId[] } = $props();

  const content = useIntlayer("WithdrawOptions");
  const format = useFormat();

  const day = $derived(format.dayMonth(new Date(`${date}T12:00:00Z`)));

  function toggle(id: GigId, on: boolean) {
    selected = on ? [...selected, id] : selected.filter((other) => other !== id);
  }
</script>

<fieldset class="flex flex-col gap-2">
  <Label as="legend" class="mb-2">{$content.legend({ date: day })}</Label>
  {#each options as option (option.id)}
    <Checkbox
      label="{optionPlace(option)} · {$content.status[option.status].value}"
      bind:checked={() => selected.includes(option.id), (on) => toggle(option.id, on)}
    />
  {/each}
  <p class="text-xs text-muted">{$content.note}</p>
  <input
    type="hidden"
    name="withdraw"
    value={JSON.stringify(options.map(({ id }) => id).filter((id) => selected.includes(id)))}
  />
</fieldset>
