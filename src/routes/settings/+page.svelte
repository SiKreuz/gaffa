<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import Select from "@gaffa/ui/Select.svelte";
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

  import BandDocumentsCard from "#lib/attachment/components/BandDocumentsCard.svelte";
  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionCard from "#lib/components/SectionCard.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import DiscordCard from "#lib/discord/components/DiscordCard.svelte";
  import { fuelTypes } from "#lib/enums.js";
  import { sectionErrors } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import BrandingCard from "#lib/settings/components/BrandingCard.svelte";
  import RequestsCard from "#lib/settings/components/RequestsCard.svelte";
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

{#snippet carFields(car: (typeof data.cars)[number] | undefined, errors: Record<string, string>)}
  <div class="grid gap-3 sm:grid-cols-[1fr_7rem_9rem_6rem]">
    <Field label={$content.name} error={errors.name}>
      <Input name="name" value={car?.name ?? ""} placeholder={$content.carPlaceholder} required />
    </Field>
    <Field label={$content.fuel}>
      <Select name="fuel" options={fuelOptions} value={car?.fuel ?? "diesel"} />
    </Field>
    <Field label={$content.consumption} error={errors.consumption}>
      <Input
        name="consumption"
        inputmode="decimal"
        value={format.number(car?.consumption ?? null)}
        required
      />
    </Field>
    <Field label={$content.seats} error={errors.seats}>
      <Input name="seats" inputmode="numeric" value={format.number(car?.seats ?? null)} />
    </Field>
  </div>
{/snippet}

{#snippet engineerFields(
  engineer: (typeof data.soundEngineers)[number] | undefined,
  errors: Record<string, string>,
)}
  <div class="grid gap-3 sm:grid-cols-3">
    <Field label={$content.name} error={errors.name}>
      <Input name="name" value={engineer?.name ?? ""} required />
    </Field>
    <Field label={$content.phone}>
      <Input name="phone" type="tel" value={engineer?.phone ?? ""} />
    </Field>
    <Field label={$content.email}>
      <Input name="email" type="email" value={engineer?.email ?? ""} />
    </Field>
  </div>
{/snippet}

<div class="mx-auto flex max-w-3xl flex-col gap-6">
  <PageTitle>{$content.title}</PageTitle>

  <SectionCard
    id="band"
    title={$content.band}
    icon={Settings}
    description={$content.bandDescription}
  >
    <SectionForm action="?/settings">
      <Field label={$content.homeAddress} hint={$content.homeAddressHint}>
        <Input
          name="homeAddress"
          value={data.settings.homeAddress}
          placeholder={$content.homeAddressPlaceholder}
        />
      </Field>
      <div class="grid gap-4 sm:grid-cols-2">
        <Field label={$content.dieselPrice} error={errorsFor("settings").dieselPrice}>
          <Input
            name="dieselPrice"
            inputmode="decimal"
            value={format.number(data.settings.dieselPrice)}
          />
        </Field>
        <Field label={$content.petrolPrice} error={errorsFor("settings").petrolPrice}>
          <Input
            name="petrolPrice"
            inputmode="decimal"
            value={format.number(data.settings.petrolPrice)}
          />
        </Field>
      </div>
    </SectionForm>
  </SectionCard>

  {#if allowed("manageUsers")}
    <BrandingCard
      branding={data.branding}
      errors={errorsFor("branding")}
      logoError={errorsFor("logo").logo ?? errorsFor("logo")._}
      iconError={errorsFor("icon").icon ?? errorsFor("icon")._}
    />
  {/if}

  <BandDocumentsCard documents={data.bandDocuments} {form} />

  <RequestsCard
    settings={data.settings}
    connected={data.discordReminderDays !== null}
    admin={data.discordWebhookUrl !== null}
    errors={errorsFor("requests")}
  />

  <DiscordCard
    configured={data.discordReminderDays !== null}
    settings={data.settings}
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
      <Button href={resolve("/settings/checklist")} class="self-start">
        {$content.editTemplate}
        <ChevronRight />
      </Button>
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
            {@render carFields(car, errorsFor(car.id))}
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
            {@render carFields(undefined, errorsFor("new"))}
            <div class="flex justify-end gap-2">
              <Button onclick={() => (adding = false)}>{$content.cancel}</Button>
              <Button type="submit" variant="primary">{$content.createCar}</Button>
            </div>
          </form>
        {:else}
          <div>
            <Button onclick={() => (adding = true)}><Plus /> {$content.addCar}</Button>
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
            {@render engineerFields(engineer, errorsFor(engineer.id))}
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
            {@render engineerFields(undefined, errorsFor("newEngineer"))}
            <div class="flex justify-end gap-2">
              <Button onclick={() => (addingEngineer = false)}>{$content.cancel}</Button>
              <Button type="submit" variant="primary">{$content.createSoundEngineer}</Button>
            </div>
          </form>
        {:else}
          <div>
            <Button onclick={() => (addingEngineer = true)}
              ><Plus /> {$content.addSoundEngineer}</Button
            >
          </div>
        {/if}
      {/if}
    </div>
  </SectionCard>
</div>
