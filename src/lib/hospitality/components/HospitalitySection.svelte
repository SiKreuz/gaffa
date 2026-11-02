<script lang="ts">
  import { UtensilsCrossed } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Checkbox from "#lib/components/Checkbox.svelte";
  import Fact from "#lib/components/Fact.svelte";
  import Field from "#lib/components/Field.svelte";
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
    <dl class="grid gap-x-6 gap-y-3 sm:grid-cols-3">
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
    </dl>
  {/snippet}
  {#snippet form()}
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="flex items-end pb-2.5">
        <Checkbox name="catering" label={$content.catering} checked={hospitality.catering} />
      </div>
      <Field id="buyout" label={$content.buyout} error={errors.buyout} hint={$content.buyoutHint}>
        <input
          id="buyout"
          name="buyout"
          class="input"
          inputmode="decimal"
          value={format.number(hospitality.buyout)}
        />
      </Field>
      <Field id="drinks" label={$content.drinks}>
        <input
          id="drinks"
          name="drinks"
          class="input"
          value={hospitality.drinks}
          placeholder={$content.drinksPlaceholder}
        />
      </Field>
    </div>
    <Field id="hospitalityNotes" label={$content.notes}>
      <textarea
        id="hospitalityNotes"
        name="hospitalityNotes"
        rows="2"
        class="input"
        placeholder={$content.notesPlaceholder}>{hospitality.hospitalityNotes}</textarea
      >
    </Field>
  {/snippet}
</Section>
