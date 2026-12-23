<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import ColumnList from "@gaffa/ui/ColumnList.svelte";
  import ColumnListRow from "@gaffa/ui/ColumnListRow.svelte";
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
            <SegmentedItem active={filter === key} onclick={() => (filter = key)}>
              {$content.filter[key]}
            </SegmentedItem>
          {/each}
        </SegmentedControl>
      </ScrollRow>
    </div>

    {#if shown.length > 0}
      <Card class="overflow-hidden">
        <ColumnList columns={[{ fit: "18rem" }, "fill", { fit: "20rem" }]}>
          {#each shown as contact (contact.id)}
            {const [local, domain] = $derived(contact.email.split("@"))}
            <ColumnListRow
              as="li"
              class="flex flex-col gap-2 border-t border-border px-5 py-3.5 first:border-t-0 lg:items-start"
            >
              <div class="flex min-w-0 flex-wrap items-center gap-2">
                <Link
                  href={resolve("/contacts/[id]", { id: contact.id })}
                  variant="quiet"
                  class="font-medium"
                >
                  {contact.name}
                </Link>
                {#each contact.roles as role (role)}<Badge>
                    {$content.contactRole[role]}
                  </Badge>{/each}
              </div>
              <div class="flex min-w-0 flex-wrap gap-1.5">
                {#each contact.assignments as owner (`${owner.kind}-${owner.id}`)}
                  <OwnerChip {owner} />
                {:else}
                  <span class="text-sm text-muted italic">{$content.unassigned}</span>
                {/each}
              </div>
              <div class="flex min-w-0 flex-col text-sm">
                {#if contact.phone}
                  <Link href="tel:{contact.phone}" variant="quiet" muted>{contact.phone}</Link>
                {/if}
                {#if contact.email}
                  <Link href="mailto:{contact.email}" variant="quiet" muted class="wrap-anywhere">
                    {local}{#if domain !== undefined}<wbr />@{domain}{/if}
                  </Link>
                {/if}
              </div>
            </ColumnListRow>
          {/each}
        </ColumnList>
      </Card>
    {:else}
      <p class="text-sm text-muted">{$content.noMatch}</p>
    {/if}
  </div>
{/if}
