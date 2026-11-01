<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import {
    Car as CarIcon,
    ChevronRight,
    Headphones,
    ListChecks,
    Plus,
    Settings,
    Trash2,
  } from "@lucide/svelte";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import Field from "#lib/components/Field.svelte";
  import SectionCard from "#lib/components/SectionCard.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import Select from "#lib/components/Select.svelte";
  import { formatNumber } from "#lib/format.js";
  import { sectionErrors } from "#lib/forms.js";
  import { fuelTypes } from "#lib/labels.js";
  import type { SoundEngineer } from "#lib/tech/soundEngineer.types.js";
  import type { Car } from "#lib/travel/car.types.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();

  const errorsFor = (name: string) => sectionErrors(form, name);
  let adding = $state(false);
  let addingEngineer = $state(false);
</script>

<svelte:head>
  <title>Einstellungen · GigOrga</title>
</svelte:head>

{#snippet carFields(car: Car | undefined, errors: Record<string, string>, prefix: string)}
  <div class="grid gap-3 sm:grid-cols-[1fr_7rem_9rem_6rem]">
    <Field id="{prefix}-name" label="Name" error={errors.name}>
      <input
        id="{prefix}-name"
        name="name"
        class="input"
        value={car?.name ?? ""}
        placeholder="z. B. Bandbus"
        required
      />
    </Field>
    <Field id="{prefix}-fuel" label="Kraftstoff">
      <Select id="{prefix}-fuel" name="fuel" options={fuelTypes} value={car?.fuel ?? "diesel"} />
    </Field>
    <Field id="{prefix}-consumption" label="Verbrauch (l/100 km)" error={errors.consumption}>
      <input
        id="{prefix}-consumption"
        name="consumption"
        class="input"
        inputmode="decimal"
        value={formatNumber(car?.consumption ?? null)}
        required
      />
    </Field>
    <Field id="{prefix}-seats" label="Sitze" error={errors.seats}>
      <input
        id="{prefix}-seats"
        name="seats"
        class="input"
        inputmode="numeric"
        value={formatNumber(car?.seats ?? null)}
      />
    </Field>
  </div>
{/snippet}

{#snippet engineerFields(
  engineer: SoundEngineer | undefined,
  errors: Record<string, string>,
  prefix: string,
)}
  <div class="grid gap-3 sm:grid-cols-3">
    <Field id="{prefix}-name" label="Name" error={errors.name}>
      <input id="{prefix}-name" name="name" class="input" value={engineer?.name ?? ""} required />
    </Field>
    <Field id="{prefix}-phone" label="Telefon">
      <input
        id="{prefix}-phone"
        name="phone"
        type="tel"
        class="input"
        value={engineer?.phone ?? ""}
      />
    </Field>
    <Field id="{prefix}-email" label="E-Mail">
      <input
        id="{prefix}-email"
        name="email"
        type="email"
        class="input"
        value={engineer?.email ?? ""}
      />
    </Field>
  </div>
{/snippet}

<div class="mx-auto flex max-w-3xl flex-col gap-6">
  <h1 class="text-2xl font-semibold tracking-tight">Einstellungen</h1>

  <SectionCard
    id="band"
    title="Band"
    icon={Settings}
    description="Standardwerte – pro Gig anpassbar."
  >
    <SectionForm action="?/settings">
      <Field
        id="homeAddress"
        label="Startadresse (Proberaum)"
        hint="Von hier aus wird die Route zur Venue berechnet."
      >
        <input
          id="homeAddress"
          name="homeAddress"
          class="input"
          value={data.settings.homeAddress}
          placeholder="Straße, PLZ Ort"
        />
      </Field>
      <div class="grid gap-4 sm:grid-cols-3">
        <Field id="bandSize" label="Personen in der Band" error={errorsFor("settings").bandSize}>
          <input
            id="bandSize"
            name="bandSize"
            class="input"
            inputmode="numeric"
            value={data.settings.bandSize}
          />
        </Field>
        <Field id="dieselPrice" label="Diesel (€/l)" error={errorsFor("settings").dieselPrice}>
          <input
            id="dieselPrice"
            name="dieselPrice"
            class="input"
            inputmode="decimal"
            value={formatNumber(data.settings.dieselPrice)}
          />
        </Field>
        <Field id="petrolPrice" label="Benzin (€/l)" error={errorsFor("settings").petrolPrice}>
          <input
            id="petrolPrice"
            name="petrolPrice"
            class="input"
            inputmode="decimal"
            value={formatNumber(data.settings.petrolPrice)}
          />
        </Field>
      </div>
    </SectionForm>
  </SectionCard>

  {#if allowed("edit")}
    <SectionCard
      id="checklist"
      title="Checkliste"
      icon={ListChecks}
      description="Aufgaben, die jeder neue Gig bekommt."
    >
      <a href={resolve("/settings/checklist")} class="btn self-start btn-ghost px-3">
        Vorlage bearbeiten
        <ChevronRight class="size-4" />
      </a>
    </SectionCard>
  {/if}

  <SectionCard
    id="cars"
    title="Autos"
    icon={CarIcon}
    description="Pro Gig wählst du aus, welche Autos fahren."
  >
    <div class="flex flex-col gap-4">
      {#each data.cars as car (car.id)}
        <div class="rounded-xl border border-border bg-bg p-4">
          <SectionForm action="?/updateCar">
            <input type="hidden" name="id" value={car.id} />
            {@render carFields(car, errorsFor(car.id), car.id)}
            {#snippet extra()}
              <div class="mr-auto">
                <ConfirmButton
                  message="Auto „{car.name}“ löschen?"
                  label="Löschen"
                  formaction="?/deleteCar"
                >
                  <Trash2 class="size-4" />
                </ConfirmButton>
              </div>
            {/snippet}
          </SectionForm>
        </div>
      {:else}
        {#if !adding}<p class="text-sm text-muted">Noch keine Autos angelegt.</p>{/if}
      {/each}

      {#if allowed("edit")}
        {#if adding || (form?.section === "new" && !form.success)}
          <form
            method="POST"
            action="?/createCar"
            class="flex flex-col gap-4 rounded-xl border border-accent/40 p-4"
            use:enhance={() =>
              async ({ result, update }) => {
                await update();
                if (result.type === "success") adding = false;
              }}
          >
            {@render carFields(undefined, errorsFor("new"), "new")}
            <div class="flex justify-end gap-2">
              <button type="button" class="btn btn-ghost" onclick={() => (adding = false)}
                >Abbrechen</button
              >
              <button type="submit" class="btn btn-primary">Auto anlegen</button>
            </div>
          </form>
        {:else}
          <div>
            <button type="button" class="btn btn-ghost" onclick={() => (adding = true)}
              ><Plus class="size-4" /> Auto hinzufügen</button
            >
          </div>
        {/if}
      {/if}
    </div>
  </SectionCard>

  <SectionCard
    id="sound-engineers"
    title="Tontechniker"
    icon={Headphones}
    description="Pro Gig wählst du aus, wer mischt."
  >
    <div class="flex flex-col gap-4">
      {#each data.soundEngineers as engineer (engineer.id)}
        <div class="rounded-xl border border-border bg-bg p-4">
          <SectionForm action="?/updateSoundEngineer">
            <input type="hidden" name="id" value={engineer.id} />
            {@render engineerFields(engineer, errorsFor(engineer.id), engineer.id)}
            {#snippet extra()}
              <div class="mr-auto">
                <ConfirmButton
                  message="Tontechniker „{engineer.name}“ entfernen? Vergangene Gigs behalten den Namen."
                  label="Entfernen"
                  formaction="?/archiveSoundEngineer"
                >
                  <Trash2 class="size-4" />
                </ConfirmButton>
              </div>
            {/snippet}
          </SectionForm>
        </div>
      {:else}
        {#if !addingEngineer}<p class="text-sm text-muted">
            Noch keine Tontechniker angelegt.
          </p>{/if}
      {/each}

      {#if allowed("edit")}
        {#if addingEngineer || (form?.section === "newEngineer" && !form.success)}
          <form
            method="POST"
            action="?/createSoundEngineer"
            class="flex flex-col gap-4 rounded-xl border border-accent/40 p-4"
            use:enhance={() =>
              async ({ result, update }) => {
                await update();
                if (result.type === "success") addingEngineer = false;
              }}
          >
            {@render engineerFields(undefined, errorsFor("newEngineer"), "newEngineer")}
            <div class="flex justify-end gap-2">
              <button type="button" class="btn btn-ghost" onclick={() => (addingEngineer = false)}
                >Abbrechen</button
              >
              <button type="submit" class="btn btn-primary">Tontechniker anlegen</button>
            </div>
          </form>
        {:else}
          <div>
            <button type="button" class="btn btn-ghost" onclick={() => (addingEngineer = true)}
              ><Plus class="size-4" /> Tontechniker hinzufügen</button
            >
          </div>
        {/if}
      {/if}
    </div>
  </SectionCard>
</div>
