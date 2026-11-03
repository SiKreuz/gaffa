<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gigorga/ui/Card.svelte";
  import Link from "@gigorga/ui/Link.svelte";
  import PageTitle from "@gigorga/ui/PageTitle.svelte";
  import { ArrowLeft } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import ContactFields from "#lib/contact/components/ContactFields.svelte";

  let { data, form } = $props();

  const content = useIntlayer("ContactPage");
</script>

<svelte:head>
  <title>{data.contact.name} · GigOrga</title>
</svelte:head>

<div class="mx-auto flex max-w-3xl flex-col gap-6">
  <div>
    <Link
      href={resolve("/venues/[id]", { id: data.venue.id })}
      variant="quiet"
      muted
      class="mb-3 inline-flex items-center gap-1 text-sm"
      ><ArrowLeft class="size-4" /> {data.venue.name}</Link
    >
    <PageTitle>{data.contact.name}</PageTitle>
  </div>
  <Card padding="lg">
    <SectionForm action="?/update">
      <ContactFields contact={data.contact} errors={form?.errors} />
      {#snippet extra()}
        <div class="mr-auto">
          <ConfirmButton
            message={$content.deleteConfirm}
            label={$content.deleteContact}
            formaction="?/delete"
          />
        </div>
      {/snippet}
    </SectionForm>
  </Card>
</div>
