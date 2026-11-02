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
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import Field from "#lib/components/Field.svelte";
  import SectionCard from "#lib/components/SectionCard.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import Select from "#lib/components/Select.svelte";
  import DiscordCard from "#lib/discord/components/DiscordCard.svelte";
  import { fuelTypes } from "#lib/enums.js";
  import { sectionErrors } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { SoundEngineer } from "#lib/tech/soundEngineer.types.js";
  import type { Car } from "#lib/travel/car.types.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();

  const content = useIntlayer("SettingsPage");
  const format = useFormat();

  const fuelOptions = $derived(
    Object.fromEntries(fuelTypes.map((key) => [key, $content.fuelType[key]])),
  );

  const errorsFor = (name: string) => sectionErrors(form, name);
  let adding = $state(false);
  let addingEngineer = $state(false);
</script>

<svelte:head>
  <title>{$content.pageTitle}</title>
</svelte:head>

{#snippet carFields(car: Car | undefined, errors: Record<string, string>, prefix: string)}
  <div class="grid gap-3 sm:grid-cols-[1fr_7rem_9rem_6rem]">
    <Field id="{prefix}-name" label={$content.name} error={errors.name}>
      <input
        id="{prefix}-name"
        name="name"
        class="input"
        value={car?.name ?? ""}
        placeholder={$content.carPlaceholder}
        required
      />
    </Field>
    <Field id="{prefix}-fuel" label={$content.fuel}>
      <Select id="{prefix}-fuel" name="fuel" options={fuelOptions} value={car?.fuel ?? "diesel"} />
    </Field>
    <Field id="{prefix}-consumption" label={$content.consumption} error={errors.consumption}>
      <input
        id="{prefix}-consumption"
        name="consumption"
        class="input"
        inputmode="decimal"
        value={format.number(car?.consumption ?? null)}
        required
      />
    </Field>
    <Field id="{prefix}-seats" label={$content.seats} error={errors.seats}>
      <input
        id="{prefix}-seats"
        name="seats"
        class="input"
        inputmode="numeric"
        value={format.number(car?.seats ?? null)}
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
    <Field id="{prefix}-name" label={$content.name} error={errors.name}>
      <input id="{prefix}-name" name="name" class="input" value={engineer?.name ?? ""} required />
    </Field>
    <Field id="{prefix}-phone" label={$content.phone}>
      <input
        id="{prefix}-phone"
        name="phone"
        type="tel"
        class="input"
        value={engineer?.phone ?? ""}
      />
    </Field>
    <Field id="{prefix}-email" label={$content.email}>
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
  <h1 class="text-2xl font-semibold tracking-tight">{$content.title}</h1>

  <SectionCard
    id="band"
    title={$content.band}
    icon={Settings}
    description={$content.bandDescription}
  >
    <SectionForm action="?/settings">
      <Field id="homeAddress" label={$content.homeAddress} hint={$content.homeAddressHint}>
        <input
          id="homeAddress"
          name="homeAddress"
          class="input"
          value={data.settings.homeAddress}
          placeholder={$content.homeAddressPlaceholder}
        />
      </Field>
      <div class="grid gap-4 sm:grid-cols-2">
        <Field
          id="dieselPrice"
          label={$content.dieselPrice}
          error={errorsFor("settings").dieselPrice}
        >
          <input
            id="dieselPrice"
            name="dieselPrice"
            class="input"
            inputmode="decimal"
            value={format.number(data.settings.dieselPrice)}
          />
        </Field>
        <Field
          id="petrolPrice"
          label={$content.petrolPrice}
          error={errorsFor("settings").petrolPrice}
        >
          <input
            id="petrolPrice"
            name="petrolPrice"
            class="input"
            inputmode="decimal"
            value={format.number(data.settings.petrolPrice)}
          />
        </Field>
      </div>
    </SectionForm>
  </SectionCard>

  <DiscordCard
    configured={data.discordConfigured}
    discordLocale={data.settings.discordLocale}
    webhookUrl={data.discordWebhookUrl}
    errors={{ ...errorsFor("discord"), ...errorsFor("discordWebhook") }}
    testError={errorsFor("discordTest")._}
  />

  {#if allowed("edit")}
    <SectionCard
      id="checklist"
      title={$content.checklist}
      icon={ListChecks}
      description={$content.checklistDescription}
    >
      <a href={resolve("/settings/checklist")} class="btn self-start btn-ghost px-3">
        {$content.editTemplate}
        <ChevronRight class="size-4" />
      </a>
    </SectionCard>
  {/if}

  <SectionCard
    id="cars"
    title={$content.cars}
    icon={CarIcon}
    description={$content.carsDescription}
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
                  message={$content.deleteCar({ name: car.name })}
                  label={$content.delete}
                  formaction="?/deleteCar"
                >
                  <Trash2 class="size-4" />
                </ConfirmButton>
              </div>
            {/snippet}
          </SectionForm>
        </div>
      {:else}
        {#if !adding}<p class="text-sm text-muted">{$content.noCars}</p>{/if}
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
                >{$content.cancel}</button
              >
              <button type="submit" class="btn btn-primary">{$content.createCar}</button>
            </div>
          </form>
        {:else}
          <div>
            <button type="button" class="btn btn-ghost" onclick={() => (adding = true)}
              ><Plus class="size-4" /> {$content.addCar}</button
            >
          </div>
        {/if}
      {/if}
    </div>
  </SectionCard>

  <SectionCard
    id="sound-engineers"
    title={$content.soundEngineers}
    icon={Headphones}
    description={$content.soundEngineersDescription}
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
                  message={$content.removeSoundEngineer({ name: engineer.name })}
                  label={$content.remove}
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
            {$content.noSoundEngineers}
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
                >{$content.cancel}</button
              >
              <button type="submit" class="btn btn-primary">{$content.createSoundEngineer}</button>
            </div>
          </form>
        {:else}
          <div>
            <button type="button" class="btn btn-ghost" onclick={() => (addingEngineer = true)}
              ><Plus class="size-4" /> {$content.addSoundEngineer}</button
            >
          </div>
        {/if}
      {/if}
    </div>
  </SectionCard>
</div>
