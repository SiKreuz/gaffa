<script lang="ts">
  import { resolve } from "$app/paths";
  import Link from "@gaffa/ui/Link.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { Settings } from "#lib/settings/settings.types.js";
  import type { Tour } from "#lib/tour/tour.types.js";
  import type { Member } from "#lib/user/user.types.js";

  import type { Settlement } from "../finance.types";
  import { ruleOf } from "../split";
  import type { PlayedGig } from "../split";
  import SettledSplit from "./SettledSplit.svelte";
  import SplitBlock from "./SplitBlock.svelte";

  type Person = Pick<Member, "id" | "name">;

  let {
    settlement,
    profit,
    settings,
    gigs,
    members,
    people,
    booked,
    scope = "gig",
    tour = null,
  }: {
    settlement: Settlement | null;
    profit: number;
    settings: Pick<Settings, "bandCutPercent" | "engineerMinimum" | "engineerBeforeCut">;
    gigs: (PlayedGig & { label: string })[];
    members: Person[];
    people: Person[];
    booked: boolean;
    scope?: "gig" | "tour";
    tour?: Tour | null;
  } = $props();

  const content = useIntlayer("SplitPanel");
</script>

{#if tour}
  <p class="flex flex-wrap gap-x-1 border-t border-border pt-4 text-sm text-muted">
    {$content.withTour}
    <Link href={`${resolve("/tours/[id]", { id: tour.id })}#settlement`}>{tour.name}</Link>
  </p>
{:else if settlement}
  <SettledSplit {settlement} {profit} />
{:else if booked}
  <SplitBlock {profit} rule={ruleOf(settings)} {gigs} {members} {people} {scope} />
{/if}
