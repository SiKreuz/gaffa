<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import { Mail, Phone, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import { useLocale } from "#lib/i18n/context.js";
  import type { ContactId } from "#lib/ids.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { roleLabel } from "../contact";
  import type { ContactOwner, ContactSummary } from "../contact.types";
  import ContactPicker from "./ContactPicker.svelte";

  let {
    owner,
    contacts,
    choices,
    errors,
  }: {
    owner: ContactOwner;
    contacts: ContactSummary[];
    choices: ContactSummary[];
    errors: Record<string, string>;
  } = $props();

  const content = useIntlayer("ContactsCard");
  const locale = useLocale();
  const assigned = $derived(new Set(contacts.map((contact) => contact.id)));
  const open = $derived(choices.filter((contact) => !assigned.has(contact.id)));
  let picked: ContactId | null = $state(null);
  let assigning = $state(false);
</script>

<Card as="section" padding="lg" class="flex flex-col gap-4">
  <h2 class="font-semibold">{$content.contacts}</h2>

  {#each contacts as contact (contact.id)}
    <div class="flex items-center gap-3">
      <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-sm">
        <Link
          href={resolve("/contacts/[id]", { id: contact.id })}
          variant="quiet"
          class="font-medium"
        >
          {contact.name}
        </Link>
        {#each contact.roles as role (role)}<Badge>{roleLabel(role, locale.current)}</Badge>{/each}
      </div>
      {#if contact.phone}
        <IconButton href="tel:{contact.phone}" label={$content.call({ name: contact.name })}>
          <Phone />
        </IconButton>
      {/if}
      {#if contact.email}
        <IconButton href="mailto:{contact.email}" label={$content.write({ name: contact.name })}>
          <Mail />
        </IconButton>
      {/if}
      {#if allowed("edit")}
        <form method="POST" action="?/unassignContact" {@attach enhance()}>
          <input type="hidden" name="contactId" value={contact.id} />
          <IconButton type="submit" label={$content.remove({ name: contact.name })}>
            <X />
          </IconButton>
        </form>
      {/if}
    </div>
  {:else}
    <p class="text-sm text-muted">{$content.empty[owner.kind]}</p>
  {/each}
  {#if contacts.length > 0}
    <p class="text-xs text-muted">{$content.inherited[owner.kind]}</p>
  {/if}

  {#if allowed("edit")}
    <form
      method="POST"
      action="?/assignContact"
      {@attach enhance(() => {
        assigning = true;
        return async ({ result, update }) => {
          await update();
          assigning = false;
          if (result.type === "success") picked = null;
        };
      })}
      class="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-end"
    >
      <Field label={$content.pick} error={errors.contactId} class="sm:flex-1">
        <ContactPicker contacts={open} name="contactId" bind:value={picked} />
      </Field>
      <Button type="submit" variant="primary" loading={assigning}>{$content.assign}</Button>
    </form>
    {#if contacts.length > 0}
      <p class="text-xs text-muted">{$content.removeHint}</p>
    {/if}
  {/if}
</Card>
