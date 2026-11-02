<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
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

<section class="flex flex-col gap-4 card p-5 sm:p-6">
  <div class="flex items-center justify-between gap-4">
    <h2 class="font-semibold">{$content.contacts}</h2>
    {#if !open && allowed("edit")}
      <button type="button" class="btn btn-ghost" onclick={() => (creating = true)}
        ><Plus class="size-4" /> {$content.newContact}</button
      >
    {/if}
  </div>

  {#each contacts as contact (contact.id)}
    <div class="flex items-center gap-3">
      <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-sm">
        <a
          href={resolve("/venues/[id]/contacts/[contactId]", {
            id: venueId,
            contactId: contact.id,
          })}
          class="font-medium hover:text-accent">{contact.name}</a
        >
        {#each contact.roles as role (role)}<span class="chip"
            >{roleLabel(role, locale.current)}</span
          >{/each}
      </div>
      {#if contact.phone}
        <a
          href="tel:{contact.phone}"
          class="btn-icon"
          aria-label={$content.call({ name: contact.name })}><Phone class="size-4" /></a
        >
      {/if}
      {#if contact.email}
        <a
          href="mailto:{contact.email}"
          class="btn-icon"
          aria-label={$content.write({ name: contact.name })}><Mail class="size-4" /></a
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
        <button type="button" class="btn btn-ghost" onclick={() => (creating = false)}
          >{$content.cancel}</button
        >
        <button type="submit" class="btn btn-primary">{$content.create}</button>
      </div>
    </form>
  {/if}
</section>
