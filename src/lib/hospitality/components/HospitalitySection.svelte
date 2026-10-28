<script lang="ts">
  import { UtensilsCrossed } from "@lucide/svelte";

  import Checkbox from "#lib/components/Checkbox.svelte";
  import Fact from "#lib/components/Fact.svelte";
  import Field from "#lib/components/Field.svelte";
  import Section from "#lib/components/Section.svelte";
  import { formatMoney, formatNumber } from "#lib/format.js";

  import type { GigHospitality } from "../hospitality.types";

  let {
    hospitality,
    errors,
    editing = $bindable(false),
  }: { hospitality: GigHospitality; errors: Record<string, string>; editing?: boolean } = $props();
</script>

<Section
  id="hospitality"
  title="Essen & Getränke"
  icon={UtensilsCrossed}
  action="?/hospitality"
  bind:editing
>
  {#snippet summary()}
    <dl class="grid gap-x-6 gap-y-3 sm:grid-cols-3">
      <Fact label="Essen">{hospitality.catering ? "Catering vor Ort" : "kein Catering"}</Fact>
      {#if hospitality.buyout !== null}<Fact label="Essensgeld (Buyout)"
          >{formatMoney(hospitality.buyout)}</Fact
        >{/if}
      {#if hospitality.drinks}<Fact label="Getränke">{hospitality.drinks}</Fact>{/if}
      {#if hospitality.hospitalityNotes}<Fact label="Notizen" wide
          >{hospitality.hospitalityNotes}</Fact
        >{/if}
    </dl>
  {/snippet}
  {#snippet form()}
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="flex items-end pb-2.5">
        <Checkbox name="catering" label="Catering / Essen vor Ort" checked={hospitality.catering} />
      </div>
      <Field
        id="buyout"
        label="Essensgeld / Buyout (€)"
        error={errors.buyout}
        hint="Geld statt Catering, gesamt"
      >
        <input
          id="buyout"
          name="buyout"
          class="input"
          inputmode="decimal"
          value={formatNumber(hospitality.buyout)}
        />
      </Field>
      <Field id="drinks" label="Getränke">
        <input
          id="drinks"
          name="drinks"
          class="input"
          value={hospitality.drinks}
          placeholder="z. B. frei, 5 Bons p. P."
        />
      </Field>
    </div>
    <Field id="hospitalityNotes" label="Notizen">
      <textarea
        id="hospitalityNotes"
        name="hospitalityNotes"
        rows="2"
        class="input"
        placeholder="Backstage, Allergien, Gästeliste …">{hospitality.hospitalityNotes}</textarea
      >
    </Field>
  {/snippet}
</Section>
