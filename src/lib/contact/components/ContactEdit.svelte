<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { ArrowLeft } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";

  import type { Contact } from "../contact.types";
  import ContactFields from "./ContactFields.svelte";

  let {
    contact,
    back,
    errors,
  }: {
    contact: Contact;
    back: { href: string; label: string };
    errors?: Record<string, string>;
  } = $props();

  const content = useIntlayer("ContactEdit");
</script>

<div class="flex flex-col gap-6">
  <div>
    <Link
      href={back.href}
      variant="quiet"
      muted
      class="mb-3 inline-flex items-center gap-1 text-sm"
    >
      <ArrowLeft class="size-4" />
      {back.label}
    </Link>
    <PageTitle>{contact.name}</PageTitle>
  </div>
  <Card padding="lg">
    <SectionForm action="?/update">
      <ContactFields {contact} {errors} />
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
