<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import { X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { ActSummary } from "#lib/act/act.types.js";
  import ActPicker from "#lib/act/components/ActPicker.svelte";
  import { enhance } from "#lib/enhance.js";
  import FestivalPicker from "#lib/festival/components/FestivalPicker.svelte";
  import type { FestivalSummary } from "#lib/festival/festival.types.js";
  import type { ActId, FestivalId, VenueId } from "#lib/ids.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import VenuePicker from "#lib/venue/components/VenuePicker.svelte";
  import type { VenueSummary } from "#lib/venue/venue.types.js";

  import { contactOwnerKinds } from "../contact.types";
  import type { ContactAssignment, ContactOwner } from "../contact.types";
  import OwnerChip from "./OwnerChip.svelte";

  let {
    assignments,
    venues,
    acts,
    festivals,
    errors,
  }: {
    assignments: ContactAssignment[];
    venues: VenueSummary[];
    acts: ActSummary[];
    festivals: FestivalSummary[];
    errors: Record<string, string>;
  } = $props();

  const content = useIntlayer("ContactAssignments");
  let kind: ContactOwner["kind"] = $state("venue");
  let pickedVenue: VenueId | null = $state(null);
  let pickedAct: ActId | null = $state(null);
  let pickedFestival: FestivalId | null = $state(null);
  let assigning = $state(false);
  const taken = $derived(new Set(assignments.map((owner) => `${owner.kind}-${owner.id}`)));
  const free = <Entry extends { id: ContactOwner["id"] }>(
    list: Entry[],
    of: ContactOwner["kind"],
  ) => list.filter((entry) => !taken.has(`${of}-${entry.id}`));

  function clearPicks() {
    pickedVenue = null;
    pickedAct = null;
    pickedFestival = null;
  }

  function choose(next: ContactOwner["kind"]) {
    kind = next;
    clearPicks();
  }
</script>

<Card as="section" padding="lg" class="flex flex-col gap-4">
  <div>
    <h2 class="font-semibold">{$content.title}</h2>
    <p class="text-sm text-muted">{$content.hint}</p>
  </div>

  <ul class="flex flex-col gap-2">
    {#each assignments as owner (`${owner.kind}-${owner.id}`)}
      <li class="flex items-center gap-2">
        <div class="flex-1"><OwnerChip {owner} /></div>
        {#if allowed("edit")}
          <form method="POST" action="?/unassign" {@attach enhance()}>
            <input type="hidden" name="kind" value={owner.kind} />
            <input type="hidden" name="ownerId" value={owner.id} />
            <IconButton type="submit" label={$content.remove({ name: owner.name })}>
              <X />
            </IconButton>
          </form>
        {/if}
      </li>
    {:else}
      <li class="text-sm text-muted">{$content.empty}</li>
    {/each}
  </ul>

  {#if allowed("edit")}
    <form
      method="POST"
      action="?/assign"
      {@attach enhance(() => {
        assigning = true;
        return async ({ result, update }) => {
          await update();
          assigning = false;
          if (result.type === "success") clearPicks();
        };
      })}
      class="flex flex-col gap-3 border-t border-border pt-4"
    >
      <input type="hidden" name="kind" value={kind} />
      <SegmentedControl label={$content.kindLabel} size="sm" class="w-max">
        {#each contactOwnerKinds as key (key)}
          <SegmentedItem active={kind === key} onclick={() => choose(key)}>
            {$content.kind[key]}
          </SegmentedItem>
        {/each}
      </SegmentedControl>
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
        {#if kind === "festival"}
          <Field label={$content.pickFestival} error={errors.ownerId} class="sm:flex-1">
            <FestivalPicker
              festivals={free(festivals, "festival")}
              name="ownerId"
              bind:value={pickedFestival}
            />
          </Field>
        {:else if kind === "act"}
          <Field label={$content.pickAct} error={errors.ownerId} class="sm:flex-1">
            <ActPicker acts={free(acts, "act")} name="ownerId" bind:value={pickedAct} />
          </Field>
        {:else}
          <Field label={$content.pickVenue} error={errors.ownerId} class="sm:flex-1">
            <VenuePicker venues={free(venues, "venue")} name="ownerId" bind:value={pickedVenue} />
          </Field>
        {/if}
        <Button type="submit" variant="primary" loading={assigning}>{$content.assign}</Button>
      </div>
    </form>
  {/if}
</Card>
