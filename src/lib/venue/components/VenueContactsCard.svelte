<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import Badge from "@gigorga/ui/Badge.svelte";
  import Button from "@gigorga/ui/Button.svelte";
  import Card from "@gigorga/ui/Card.svelte";
  import IconButton from "@gigorga/ui/IconButton.svelte";
  import Link from "@gigorga/ui/Link.svelte";
  import { Mail, Phone, Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ContactFields from "#lib/contact/components/ContactFields.svelte";
  import { roleLabel } from "#lib/contact/contact.js";
  import type { ContactSummary } from "#lib/contact/contact.types.js";
  import { useLocale } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let {
    venueId,
    contacts,
    values,
    errors,
  }: {
    venueId: string;
    contacts: ContactSummary[];
    values?: Record<string, string>;
    errors: Record<string, string>;
  } = $props();

  const content = useIntlayer("VenueContactsCard");
  const locale = useLocale();

  let creating = $state(false);
  const open = $derived(creating || values !== undefined);
</script>

<Card as="section" padding="lg" class="flex flex-col gap-4">
  <div class="flex items-center justify-between gap-4">
    <h2 class="font-semibold">{$content.contacts}</h2>
    {#if !open && allowed("edit")}
      <Button onclick={() => (creating = true)}><Plus /> {$content.newContact}</Button>
    {/if}
  </div>

  {#each contacts as contact (contact.id)}
    <div class="flex items-center gap-3">
      <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-sm">
        <Link
          href={resolve("/venues/[id]/contacts/[contactId]", {
            id: venueId,
            contactId: contact.id,
          })}
          variant="quiet"
          class="font-medium">{contact.name}</Link
        >
        {#each contact.roles as role (role)}<Badge>{roleLabel(role, locale.current)}</Badge>{/each}
      </div>
      {#if contact.phone}
        <IconButton href="tel:{contact.phone}" label={$content.call({ name: contact.name })}
          ><Phone /></IconButton
        >
      {/if}
      {#if contact.email}
        <IconButton href="mailto:{contact.email}" label={$content.write({ name: contact.name })}
          ><Mail /></IconButton
        >
      {/if}
    </div>
  {:else}
    {#if !open}<p class="text-sm text-muted">{$content.empty}</p>{/if}
  {/each}
  {#if contacts.length > 0}
    <p class="text-xs text-muted">{$content.inherited}</p>
  {/if}

  {#if open}
    <form
      method="POST"
      action="?/createContact"
      use:enhance={() =>
        async ({ result, update }) => {
          await update();
          if (result.type === "success") creating = false;
        }}
      class="flex flex-col gap-4 border-t border-border pt-4"
    >
      <h3 class="text-sm font-semibold">{$content.newContact}</h3>
      <ContactFields {values} {errors} />
      <div class="flex justify-end gap-2">
        <Button onclick={() => (creating = false)}>{$content.cancel}</Button>
        <Button type="submit" variant="primary">{$content.create}</Button>
      </div>
    </form>
  {/if}
</Card>
