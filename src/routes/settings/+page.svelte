<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Page from "@gaffa/ui/Page.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { ChevronRight, Fuel, ListChecks, Settings } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import BandDocumentsCard from "#lib/attachment/components/BandDocumentsCard.svelte";
  import OnThisPage from "#lib/components/OnThisPage.svelte";
  import SectionCard from "#lib/components/SectionCard.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import DiscordCard from "#lib/discord/components/DiscordCard.svelte";
  import { sectionErrors } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import BrandingCard from "#lib/settings/components/BrandingCard.svelte";
  import FinanceSettingsCard from "#lib/settings/components/FinanceSettingsCard.svelte";
  import HomeAddressField from "#lib/settings/components/HomeAddressField.svelte";
  import RequestsCard from "#lib/settings/components/RequestsCard.svelte";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();

  const content = useIntlayer("SettingsPage");
  const format = useFormat();

  const errorsFor = (name: string) => sectionErrors(form, name);

  const sections = $derived(
    [
      { id: "band", label: $content.band.value },
      { id: "fuel", label: $content.fuel.value },
      allowed("manageUsers") && { id: "branding", label: $content.branding.value },
      { id: "band-documents", label: $content.bandDocuments.value },
      { id: "finance", label: $content.finance.value },
      { id: "requests", label: $content.requests.value },
      { id: "discord", label: $content.discord.value },
      allowed("edit") && { id: "checklist", label: $content.checklist.value },
    ].filter((section) => section !== false),
  );
</script>

<svelte:head>
  <title>{$content.pageTitle}</title>
</svelte:head>

<Page class="xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:items-start xl:gap-x-10">
  <div class="flex min-w-0 flex-col gap-6">
    <PageTitle>{$content.title}</PageTitle>

    <SectionCard
      id="band"
      title={$content.band}
      icon={Settings}
      description={$content.bandDescription}
    >
      <SectionForm action="?/home">
        <HomeAddressField home={data.settings} error={errorsFor("home").homeAddress} />
      </SectionForm>
    </SectionCard>

    <SectionCard id="fuel" title={$content.fuel} icon={Fuel} description={$content.fuelDescription}>
      <SectionForm action="?/fuel">
        <div class="grid gap-4 sm:grid-cols-2">
          <Field label={$content.dieselPrice} error={errorsFor("fuel").dieselPrice}>
            <Input
              name="dieselPrice"
              inputmode="decimal"
              value={format.number(data.settings.dieselPrice)}
            />
          </Field>
          <Field label={$content.petrolPrice} error={errorsFor("fuel").petrolPrice}>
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

    <FinanceSettingsCard settings={data.settings} errors={errorsFor("finance")} />

    <RequestsCard
      settings={data.settings}
      connected={data.discordReminder !== null}
      admin={data.discordWebhookUrl !== null}
      errors={errorsFor("requests")}
    />

    <DiscordCard
      configured={data.discordReminder !== null}
      settings={data.settings}
      webhookUrl={data.discordWebhookUrl}
      errors={errorsFor("discordWebhook")}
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
  </div>
  <OnThisPage groups={[{ items: sections }]} class="hidden xl:sticky xl:top-10 xl:flex" />
</Page>
