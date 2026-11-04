<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import SegmentedControl from "@gigorga/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gigorga/ui/SegmentedItem.svelte";
  import { CalendarDays, List } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { GigView } from "../gig.schema";

  let { view }: { view: GigView } = $props();

  const content = useIntlayer("ViewSwitch");

  const views = [
    { view: "list", icon: List },
    { view: "calendar", icon: CalendarDays },
  ] as const;

  function viewQuery(target: GigView) {
    const params = [...page.url.searchParams].filter(([key]) => key === "status");
    if (target === "calendar") {
      params.push(["view", "calendar"]);
    }
    return params.length > 0 ? `?${new URLSearchParams(params)}` : "";
  }
</script>

<SegmentedControl as="nav" label={$content.view} size="md">
  {#each views as item (item.view)}
    <SegmentedItem href="{resolve('/')}{viewQuery(item.view)}" active={view === item.view}>
      <item.icon class="hidden sm:block" />
      {$content[item.view]}
    </SegmentedItem>
  {/each}
</SegmentedControl>
