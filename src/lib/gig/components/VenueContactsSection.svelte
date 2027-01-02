<script lang="ts">
  import type { SubmitFunction } from "$app/forms";
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Fact from "@gaffa/ui/Fact.svelte";
  import FactList from "@gaffa/ui/FactList.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import { Building2, ExternalLink, Mail, MapPin, Phone, Plus, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import RolesInput from "#lib/contact/components/RolesInput.svelte";
  import { belongsTo, roleLabel } from "#lib/contact/contact.js";
  import type { ContactSummary, GigContact } from "#lib/contact/contact.types.js";
  import { enhance } from "#lib/enhance.js";
  import { mapsSearchUrl } from "#lib/format.js";
  import { useLocale } from "#lib/i18n/context.js";
  import { contactIdSchema } from "#lib/ids.js";
  import type { ActId, ContactId } from "#lib/ids.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import { postalAddress } from "#lib/venue/venue.js";
  import type { CrewVenue } from "#lib/venue/venue.types.js";

  let {
    venue,
    headliner = null,
    linked,
    contacts,
    errors,
    editing = $bindable(false),
  }: {
    venue: CrewVenue | null;
    headliner?: { id: ActId; name: string } | null;
    linked: GigContact[];
    contacts: ContactSummary[];
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const locale = useLocale();
  const content = useIntlayer("VenueContactsSection");
  const uid = $props.id();

  const crewNotes = $derived(allowed("band") ? "" : (venue?.notes ?? ""));
  const mapsUrl = $derived(
    venue ? mapsSearchUrl([venue.name, postalAddress(venue)].filter(Boolean).join(", ")) : "",
  );
  const linkedIds = $derived(new Set(linked.map((link) => link.contact.id)));
  let pickedId: ContactId | null = $state(null);
  let linking: ContactId | "new" | null = $state(null);

  const linkContact =
    (which: ContactId | "new"): SubmitFunction =>
    () => {
      linking = which;
      return async ({ update }) => {
        await update({ reset: which === "new" });
        linking = null;
      };
    };

  const fromHeadliner = (contact: ContactSummary) =>
    headliner !== null && belongsTo(contact, { kind: "act", id: headliner.id });

  const choiceLabel = (contact: ContactSummary) =>
    headliner && fromHeadliner(contact) ? `${contact.name} · ${headliner.name}` : contact.name;

  const pickedRoles = $derived(contacts.find((contact) => contact.id === pickedId)?.roles ?? []);
</script>

{#snippet contactDetails(link: GigContact)}
  <div class="min-w-0 flex-1 text-sm">
    <div class="flex flex-wrap items-center gap-2">
      {#if allowed("band")}
        <Link
          href={resolve("/contacts/[id]", { id: link.contact.id })}
          variant="quiet"
          class="font-medium"
        >
          {link.contact.name}
        </Link>
      {:else}
        <span class="font-medium">{link.contact.name}</span>
      {/if}
      {#each link.roles as role (role)}<Badge>{roleLabel(role, locale.current)}</Badge>{/each}
      {#if headliner && fromHeadliner(link.contact)}
        <Badge tone="accent">{headliner.name}</Badge>
      {/if}
    </div>
    <div class="mt-0.5 flex flex-wrap gap-x-4 text-muted">
      {#if link.contact.phone}
        <Link href="tel:{link.contact.phone}" variant="quiet" class="flex items-center gap-1">
          <Phone class="size-3.5" />{link.contact.phone}
        </Link>
      {/if}
      {#if link.contact.email}
        <Link
          href="mailto:{link.contact.email}"
          variant="quiet"
          class="flex min-w-0 items-center gap-1"
        >
          <Mail class="size-3.5 shrink-0" /><span class="min-w-0 wrap-anywhere">
            {link.contact.email}
          </span>
        </Link>
      {/if}
    </div>
  </div>
{/snippet}

<Section id="contacts" title={$content.title.value} icon={Building2} bind:editing>
  {#snippet summary()}
    <div class="flex flex-col gap-4">
      {#if venue}
        <div>
          {#if allowed("band")}
            <Link
              href={resolve("/venues/[id]", { id: venue.id })}
              variant="quiet"
              class="font-medium"
            >
              {venue.name}
            </Link>
          {:else}
            <span class="font-medium">{venue.name}</span>
          {/if}
          {#if postalAddress(venue)}
            <Link
              href={mapsUrl}
              external
              variant="quiet"
              muted
              class="flex items-center gap-1 text-sm"
            >
              <MapPin class="size-3.5" />{postalAddress(venue)}
            </Link>
          {:else if allowed("edit")}
            <Link href={resolve("/venues/[id]", { id: venue.id })} variant="accent" class="text-xs">
              {$content.addAddress}
            </Link>
          {/if}
        </div>
        {#if venue.capacity || venue.stage || venue.loadIn || venue.website || crewNotes}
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
                >
                  {$content.open}<ExternalLink class="size-3" />
                </Link>
              </Fact>
            {/if}
            {#if venue.loadIn}<Fact label={$content.loadIn} wide>{venue.loadIn}</Fact>{/if}
            {#if crewNotes}<Fact label={$content.notes} wide>{crewNotes}</Fact>{/if}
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
              href={resolve("/contacts/[id]", { id: link.contact.id })}
              id="{uid}-{link.contact.id}"
              variant="quiet"
              class="min-w-0 flex-1 text-sm font-medium"
            >
              {link.contact.name}
            </Link>
            <form method="POST" action="?/unlinkContact" {@attach enhance()}>
              <input type="hidden" name="contactId" value={link.contact.id} />
              <IconButton type="submit" tone="danger" label={$content.removeContact}>
                <X />
              </IconButton>
            </form>
          </div>
          <form
            method="POST"
            action="?/linkContact"
            {@attach enhance(linkContact(link.contact.id))}
            class="flex flex-col gap-2 sm:flex-row sm:items-center"
          >
            <input type="hidden" name="contactId" value={link.contact.id} />
            <div class="flex-1">
              <RolesInput roles={link.roles} labelledBy="{uid}-{link.contact.id}" />
            </div>
            <Button type="submit" loading={linking === link.contact.id}>{$content.saveRoles}</Button
            >
          </form>
        </div>
      {/each}
      {#if venue || headliner}
        <form
          method="POST"
          action="?/linkContact"
          {@attach enhance(linkContact("new"))}
          class="flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <Select
            name="contactId"
            bind:value={
              () => pickedId ?? "",
              (next) => (pickedId = contactIdSchema.safeParse(next).data ?? null)
            }
            class="sm:flex-1"
            aria-label={$content.contact}
          >
            <option value="">{$content.chooseContact}</option>
            {#each contacts.filter((contact) => !linkedIds.has(contact.id)) as contact (contact.id)}
              <option value={contact.id}>{choiceLabel(contact)}</option>
            {/each}
          </Select>
          {#key linked.length}<div class="sm:flex-1"><RolesInput roles={pickedRoles} /></div>{/key}
          <Button type="submit" loading={linking === "new"}><Plus /> {$content.link}</Button>
        </form>
        {#if errors.contactId}<Message tone="danger">{errors.contactId}</Message>{/if}
        <p class="text-xs text-muted">
          {$content.newContact}
          {#if venue}
            <Link href={resolve("/venues/[id]", { id: venue.id })}>{$content.createAtVenue}</Link>
          {/if}
          {#if headliner}
            <Link href={resolve("/acts/[id]", { id: headliner.id })}>{$content.createAtAct}</Link>
          {/if}
        </p>
      {:else}
        <p class="text-sm text-muted">
          {$content.venueFirst}
        </p>
      {/if}
    </div>
  {/snippet}
</Section>
