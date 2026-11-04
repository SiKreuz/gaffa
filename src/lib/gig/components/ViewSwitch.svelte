<script lang="ts">
  import { resolve } from "$app/paths";
  import SegmentedControl from "@gigorga/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gigorga/ui/SegmentedItem.svelte";
  import { CalendarDays, List } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { GigView } from "../gig.schema";
  import { gigListSearch } from "../listQuery";
  import type { GigListQuery } from "../listQuery";

  let { query }: { query: GigListQuery } = $props();

  const content = useIntlayer("ViewSwitch");

  const views = [
    { view: "list", icon: List },
    { view: "calendar", icon: CalendarDays },
  ] as const;

  function viewQuery(view: GigView) {
    return gigListSearch({ status: query.status, view, month: null, past: false });
  }
</script>

<SegmentedControl as="nav" label={$content.view} size="md">
  {#each views as item (item.view)}
    <SegmentedItem
      href="{resolve('/')}{viewQuery(item.view)}"
      active={query.view === item.view}
      data-sveltekit-noscroll
      data-sveltekit-keepfocus
    >
      <item.icon class="hidden sm:block" />
      {$content[item.view]}
    </SegmentedItem>
  {/each}
</SegmentedControl>
