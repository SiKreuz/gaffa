<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gaffa/ui/Card.svelte";
  import ColumnList from "@gaffa/ui/ColumnList.svelte";
  import ColumnListRow from "@gaffa/ui/ColumnListRow.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import { todayIso } from "#lib/format.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { GigId } from "#lib/ids.js";

  import type { StatusOfGig } from "../status";
  import { displayStatus } from "../status";

  type ListedGig = StatusOfGig & {
    id: GigId;
    title: string;
    venue?: { name: string; city: string } | null;
  };

  let { title, gigs, empty }: { title: string; gigs: ListedGig[]; empty?: string } = $props();

  const content = useIntlayer("EntityGigList");
  const format = useFormat();
</script>

{#if gigs.length > 0 || empty}
  <section class="flex flex-col gap-2">
    <h2 class="px-1 text-sm font-semibold text-muted">{title}</h2>
    {#if gigs.length > 0}
      <Card class="overflow-hidden">
        <ColumnList from="sm" columns={["fit", "fill", "fit"]} label={title}>
          {#each gigs as gig (gig.id)}
            <ColumnListRow
              as="li"
              class="relative grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5 border-t border-border px-5 py-3 first:border-t-0 hover:bg-surface-2"
            >
              <span class="text-sm text-muted tabular-nums">{format.date(gig.date)}</span>
              <a
                href={resolve("/gigs/[id]", { id: gig.id })}
                class="col-span-2 row-start-2 min-w-0 after:absolute after:inset-0 sm:col-span-1 sm:row-start-auto"
              >
                <MetaLine>
                  <MetaItem class="font-medium">{gig.title}</MetaItem>
                  {#if gig.venue}
                    <MetaItem class="text-sm text-muted">
                      {[gig.venue.name, gig.venue.city].filter(Boolean).join(", ")}
                    </MetaItem>
                  {:else if gig.venue === null}
                    <MetaItem class="text-sm text-muted">{$content.venueOpen}</MetaItem>
                  {/if}
                </MetaLine>
              </a>
              <span class="col-start-2 row-start-1 justify-self-end sm:col-auto sm:row-auto">
                <StatusChip status={displayStatus(gig, todayIso())} />
              </span>
            </ColumnListRow>
          {/each}
        </ColumnList>
      </Card>
    {:else}
      <p class="px-1 text-sm text-muted">{empty}</p>
    {/if}
  </section>
{/if}
