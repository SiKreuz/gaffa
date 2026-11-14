<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import Badge from "@gigorga/ui/Badge.svelte";
  import Button from "@gigorga/ui/Button.svelte";
  import Fact from "@gigorga/ui/Fact.svelte";
  import FactList from "@gigorga/ui/FactList.svelte";
  import IconButton from "@gigorga/ui/IconButton.svelte";
  import Link from "@gigorga/ui/Link.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import Select from "@gigorga/ui/Select.svelte";
  import { Building2, ExternalLink, Mail, MapPin, Phone, Plus, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import RolesInput from "#lib/contact/components/RolesInput.svelte";
  import { roleLabel } from "#lib/contact/contact.js";
  import type { ContactSummary, GigContact } from "#lib/contact/contact.types.js";
  import { useLocale } from "#lib/i18n/context.js";
  import type { Venue } from "#lib/venue/venue.types.js";

  let {
    venue,
    linked,
    contacts,
    errors,
    editing = $bindable(false),
  }: {
    venue: Venue | null;
    linked: GigContact[];
    contacts: ContactSummary[];
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const locale = useLocale();
  const content = useIntlayer("VenueContactsSection");
  const uid = $props.id();

  const mapsUrl = $derived(
    venue
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          [venue.name, venue.address, venue.city].filter(Boolean).join(", "),
        )}`
      : "",
  );
  const linkedIds = $derived(new Set(linked.map((link) => link.contact.id)));
  let pickedId = $state("");
  const pickedRoles = $derived(contacts.find((contact) => contact.id === pickedId)?.roles ?? []);
</script>

{#snippet contactDetails(link: GigContact)}
  <div class="min-w-0 flex-1 text-sm">
    <div class="flex flex-wrap items-center gap-2">
      <Link
        href={resolve("/venues/[id]/contacts/[contactId]", {
          id: link.contact.venueId,
          contactId: link.contact.id,
        })}
        variant="quiet"
        class="font-medium">{link.contact.name}</Link
      >
      {#each link.roles as role (role)}<Badge>{roleLabel(role, locale.current)}</Badge>{/each}
    </div>
    <div class="mt-0.5 flex flex-wrap gap-x-4 text-muted">
      {#if link.contact.phone}
        <Link href="tel:{link.contact.phone}" variant="quiet" class="flex items-center gap-1"
          ><Phone class="size-3.5" />{link.contact.phone}</Link
        >
      {/if}
      {#if link.contact.email}
        <Link href="mailto:{link.contact.email}" variant="quiet" class="flex items-center gap-1"
          ><Mail class="size-3.5" />{link.contact.email}</Link
        >
      {/if}
    </div>
  </div>
{/snippet}

<Section id="contacts" title={$content.title.value} icon={Building2} bind:editing>
  {#snippet summary()}
    <div class="flex flex-col gap-4">
      {#if venue}
        <div>
          <Link href={resolve("/venues/[id]", { id: venue.id })} variant="quiet" class="font-medium"
            >{venue.name}</Link
          >
          {#if venue.address || venue.city}
            <Link
              href={mapsUrl}
              external
              variant="quiet"
              muted
              class="flex items-center gap-1 text-sm"
            >
              <MapPin class="size-3.5" />{[venue.address, venue.city].filter(Boolean).join(", ")}
            </Link>
          {:else}
            <Link href={resolve("/venues/[id]", { id: venue.id })} variant="accent" class="text-xs"
              >{$content.addAddress}</Link
            >
          {/if}
        </div>
        {#if venue.capacity || venue.stage || venue.loadIn || venue.website}
          <FactList>
            {#if venue.capacity}<Fact label={$content.capacity}>{venue.capacity}</Fact>{/if}
            {#if venue.stage}<Fact label={$content.stage}>{venue.stage}</Fact>{/if}
            {#if venue.website}
              <Fact label={$content.website}>
                <Link
                  href={venue.website}
                  external
                  variant="accent"
                  class="inline-flex items-center gap-1"
                  >{$content.open}<ExternalLink class="size-3" /></Link
                >
              </Fact>
            {/if}
            {#if venue.loadIn}<Fact label={$content.loadIn} wide>{venue.loadIn}</Fact>{/if}
          </FactList>
        {/if}
      {/if}
      {#if linked.length > 0}
        <div class={["flex flex-col gap-3", venue && "border-t border-border pt-4"]}>
          {#each linked as link (link.contact.id)}
            <div class="flex items-center gap-3">{@render contactDetails(link)}</div>
          {/each}
        </div>
      {/if}
    </div>
  {/snippet}
  {#snippet form()}
    <div class="flex flex-col gap-3">
      {#each linked as link (link.contact.id)}
        <div class="flex flex-col gap-2 rounded-lg border border-border p-3">
          <div class="flex items-center gap-3">
            <Link
              href={resolve("/venues/[id]/contacts/[contactId]", {
                id: link.contact.venueId,
                contactId: link.contact.id,
              })}
              id="{uid}-{link.contact.id}"
              variant="quiet"
              class="min-w-0 flex-1 text-sm font-medium">{link.contact.name}</Link
            >
            <form method="POST" action="?/unlinkContact" use:enhance>
              <input type="hidden" name="contactId" value={link.contact.id} />
              <IconButton type="submit" tone="danger" label={$content.removeContact}
                ><X /></IconButton
              >
            </form>
          </div>
          <form
            method="POST"
            action="?/linkContact"
            use:enhance={() =>
              ({ update }) =>
                update({ reset: false })}
            class="flex flex-col gap-2 sm:flex-row sm:items-center"
          >
            <input type="hidden" name="contactId" value={link.contact.id} />
            <div class="flex-1">
              <RolesInput roles={link.roles} labelledBy="{uid}-{link.contact.id}" />
            </div>
            <Button type="submit">{$content.saveRoles}</Button>
          </form>
        </div>
      {/each}
      {#if venue}
        <form
          method="POST"
          action="?/linkContact"
          use:enhance
          class="flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <Select
            name="contactId"
            bind:value={pickedId}
            class="sm:flex-1"
            aria-label={$content.contact}
          >
            <option value="">{$content.chooseContact}</option>
            {#each contacts.filter((contact) => !linkedIds.has(contact.id)) as contact (contact.id)}
              <option value={contact.id}>{contact.name}</option>
            {/each}
          </Select>
          {#key linked.length}<div class="sm:flex-1"><RolesInput roles={pickedRoles} /></div>{/key}
          <Button type="submit"><Plus /> {$content.link}</Button>
        </form>
        {#if errors.contactId}<Message tone="danger">{errors.contactId}</Message>{/if}
        <p class="text-xs text-muted">
          {$content.newContact}
          <Link href={resolve("/venues/[id]", { id: venue.id })}>{$content.createAtVenue}</Link>
        </p>
      {:else}
        <p class="text-sm text-muted">
          {$content.venueFirst}
        </p>
      {/if}
    </div>
  {/snippet}
</Section>
