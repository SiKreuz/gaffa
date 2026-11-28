<script lang="ts">
  import Label from "@gaffa/ui/Label.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { requestTargets } from "#lib/enums.js";
  import type { RequestTarget } from "#lib/enums.js";

  let { to = $bindable("venue") }: { to?: RequestTarget } = $props();

  const content = useIntlayer("RequestTargetSwitch");
</script>

<div class="flex flex-col gap-2">
  <Label as="span">{$content.to}</Label>
  <SegmentedControl label={$content.to} size="sm" class="self-start">
    {#each requestTargets as target (target)}
      <SegmentedItem active={to === target} onclick={() => (to = target)}>
        {$content.target[target]}
      </SegmentedItem>
    {/each}
  </SegmentedControl>
  <input type="hidden" name="to" value={to} />
</div>
