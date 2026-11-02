<script lang="ts">
  import { resolve } from "$app/paths";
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
    <a
      href={resolve("/venues/[id]", { id: data.venue.id })}
      class="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-text"
      ><ArrowLeft class="size-4" /> {data.venue.name}</a
    >
    <h1 class="text-2xl font-semibold tracking-tight">{data.contact.name}</h1>
  </div>
  <div class="card p-5 sm:p-6">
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
  </div>
</div>
