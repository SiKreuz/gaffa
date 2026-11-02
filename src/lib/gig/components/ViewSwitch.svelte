<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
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
    if (target === "calendar") params.push(["view", "calendar"]);
    return params.length > 0 ? `?${new URLSearchParams(params)}` : "";
  }
</script>

<nav aria-label={$content.view} class="grid grid-cols-2 gap-0.5 rounded-lg bg-surface-2 p-0.5">
  {#each views as item (item.view)}
    {@const active = view === item.view}
    <a
      href="{resolve('/')}{viewQuery(item.view)}"
      aria-current={active ? "page" : undefined}
      class={[
        "flex h-9 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition-colors",
        active ? "bg-surface text-text shadow-sm" : "text-muted hover:text-text",
      ]}
    >
      <item.icon class="hidden size-4 sm:block" aria-hidden="true" />
      {$content[item.view]}
    </a>
  {/each}
</nav>
