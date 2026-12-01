<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import ScrollRow from "@gaffa/ui/ScrollRow.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { contactFilters, filterContacts } from "../contact";
  import type { ContactFilter } from "../contact";
  import type { ContactListItem } from "../contact.types";
  import OwnerChip from "./OwnerChip.svelte";

  let { contacts }: { contacts: ContactListItem[] } = $props();

  const content = useIntlayer("ContactList");
  let filter: ContactFilter = $state("all");
  let query = $state("");
  const shown = $derived(filterContacts(contacts, { filter, query }));
</script>

{#if contacts.length === 0}
  <p class="text-sm text-muted">{$content.empty}</p>
{:else}
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Input
        type="search"
        bind:value={query}
        aria-label={$content.search}
        placeholder={$content.searchPlaceholder}
        class="sm:flex-1"
      />
      <ScrollRow trackClass="-mx-4 px-4 sm:mx-0 sm:px-0">
        <SegmentedControl label={$content.filterLabel} size="sm" class="w-max">
          {#each contactFilters as key (key)}
            <SegmentedItem active={filter === key} onclick={() => (filter = key)}
              >{$content.filter[key]}</SegmentedItem
            >
          {/each}
        </SegmentedControl>
      </ScrollRow>
    </div>

    {#if shown.length > 0}
      <Card as="ul" divided>
        {#each shown as contact (contact.id)}
          <li class="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:gap-4">
            <div class="flex min-w-0 flex-wrap items-center gap-2 sm:w-64 sm:flex-none">
              <Link
                href={resolve("/contacts/[id]", { id: contact.id })}
                variant="quiet"
                class="font-medium">{contact.name}</Link
              >
              {#each contact.roles as role (role)}<Badge>{$content.contactRole[role]}</Badge>{/each}
            </div>
            <div class="flex min-w-0 flex-1 flex-wrap gap-1.5">
              {#each contact.assignments as owner (`${owner.kind}-${owner.id}`)}
                <OwnerChip {owner} />
              {:else}
                <span class="text-sm text-muted italic">{$content.unassigned}</span>
              {/each}
            </div>
            {#if contact.email || contact.phone}
              <span class="truncate text-sm text-muted sm:w-56 sm:text-right"
                >{contact.email || contact.phone}</span
              >
            {/if}
          </li>
        {/each}
      </Card>
    {:else}
      <p class="text-sm text-muted">{$content.noMatch}</p>
    {/if}
  </div>
{/if}
