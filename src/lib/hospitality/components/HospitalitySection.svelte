<script lang="ts">
  import Checkbox from "@gigorga/ui/Checkbox.svelte";
  import Fact from "@gigorga/ui/Fact.svelte";
  import FactList from "@gigorga/ui/FactList.svelte";
  import Field from "@gigorga/ui/Field.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Textarea from "@gigorga/ui/Textarea.svelte";
  import { UtensilsCrossed } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import type { GigHospitality } from "../hospitality.types";

  let {
    hospitality,
    errors,
    editing = $bindable(false),
  }: { hospitality: GigHospitality; errors: Record<string, string>; editing?: boolean } = $props();

  const content = useIntlayer("HospitalitySection");
  const format = useFormat();
</script>

<Section
  id="hospitality"
  title={$content.title}
  icon={UtensilsCrossed}
  action="?/hospitality"
  bind:editing
>
  {#snippet summary()}
    <FactList>
      <Fact label={$content.food}
        >{hospitality.catering ? $content.cateringOnSite : $content.noCatering}</Fact
      >
      {#if hospitality.buyout !== null}<Fact label={$content.buyoutFact}
          >{format.money(hospitality.buyout)}</Fact
        >{/if}
      {#if hospitality.drinks}<Fact label={$content.drinks}>{hospitality.drinks}</Fact>{/if}
      {#if hospitality.hospitalityNotes}<Fact label={$content.notes} wide
          >{hospitality.hospitalityNotes}</Fact
        >{/if}
    </FactList>
  {/snippet}
  {#snippet form()}
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="flex items-end pb-2.5">
        <Checkbox name="catering" label={$content.catering} checked={hospitality.catering} />
      </div>
      <Field label={$content.buyout} error={errors.buyout} hint={$content.buyoutHint}>
        <Input name="buyout" inputmode="decimal" value={format.number(hospitality.buyout)} />
      </Field>
      <Field label={$content.drinks}>
        <Input name="drinks" value={hospitality.drinks} placeholder={$content.drinksPlaceholder} />
      </Field>
    </div>
    <Field label={$content.notes}>
      <Textarea
        name="hospitalityNotes"
        placeholder={$content.notesPlaceholder}
        value={hospitality.hospitalityNotes}
      />
    </Field>
  {/snippet}
</Section>
