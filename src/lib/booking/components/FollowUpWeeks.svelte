<script lang="ts">
  import Label from "@gaffa/ui/Label.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { defaultFollowUpWeeks, followUpWeeks } from "../booking";

  let { weeks = $bindable(defaultFollowUpWeeks) }: { weeks?: number } = $props();

  const content = useIntlayer("FollowUpWeeks");
</script>

<div class="flex flex-col gap-2">
  <Label as="span">{$content.followUp}</Label>
  <SegmentedControl label={$content.followUp} size="sm" class="self-start">
    {#each followUpWeeks as count (count)}
      <SegmentedItem active={weeks === count} onclick={() => (weeks = count)}>
        {$content.weeks({ count })}
      </SegmentedItem>
    {/each}
  </SegmentedControl>
  <input type="hidden" name="followUpWeeks" value={weeks} />
</div>
