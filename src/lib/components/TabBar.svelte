<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import Badge from "@gaffa/ui/Badge.svelte";
  import {
    Building2,
    CalendarDays,
    Handshake,
    ListChecks,
    Menu,
    MicVocal,
    Route,
  } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { isActive } from "#lib/navigation.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { overdue = 0, dueFollowUps = 0 }: { overdue?: number; dueFollowUps?: number } = $props();

  type Tab = {
    href: string;
    label: "gigs" | "booking" | "calendar" | "tasks" | "tours" | "venues" | "more";
    icon: typeof CalendarDays;
    match: string[];
    badge?: "tasks" | "booking";
  };

  const gigs: Tab = {
    href: resolve("/"),
    label: "gigs",
    icon: MicVocal,
    match: ["/", "/gigs"],
  };
  const calendar: Tab = {
    href: resolve("/calendar"),
    label: "calendar",
    icon: CalendarDays,
    match: ["/calendar"],
  };
  const tasks: Tab = {
    href: resolve("/tasks"),
    label: "tasks",
    icon: ListChecks,
    match: ["/tasks"],
    badge: "tasks",
  };
  const booking: Tab = {
    href: resolve("/booking"),
    label: "booking",
    icon: Handshake,
    match: ["/booking"],
    badge: "booking",
  };
  const tours: Tab = { href: resolve("/tours"), label: "tours", icon: Route, match: ["/tours"] };
  const venues: Tab = {
    href: resolve("/venues"),
    label: "venues",
    icon: Building2,
    match: ["/venues"],
  };
  const more = (extra: string[]): Tab => ({
    href: resolve("/more"),
    label: "more",
    icon: Menu,
    match: ["/more", "/settings", "/users", "/songs", "/rehearsals", ...extra],
  });
  const tabs = $derived.by(() => {
    if (!allowed("band")) {
      return [gigs, calendar, more([])];
    }
    return allowed("edit")
      ? [gigs, booking, calendar, tasks, more(["/venues", "/tours"])]
      : [gigs, calendar, tours, venues, more(["/booking"])];
  });

  const content = useIntlayer("TabBar");

  const badgeOf = (tab: Tab) => {
    if (tab.badge === "tasks" && overdue > 0) {
      return { count: overdue, tone: "danger", label: $content.overdue.value } as const;
    }
    if (tab.badge === "booking" && dueFollowUps > 0) {
      return { count: dueFollowUps, tone: "warning", label: $content.due.value } as const;
    }
    return null;
  };
</script>

<nav
  aria-label={$content.mainNavigation}
  class:grid-cols-3={tabs.length === 3}
  class:grid-cols-5={tabs.length === 5}
  class="grid border-t border-border bg-surface/90 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md"
>
  {#each tabs as tab (tab.href)}
    {@const Icon = tab.icon}
    {@const active = isActive(page.url.pathname, tab.match)}
    {@const badge = badgeOf(tab)}
    <a
      href={tab.href}
      aria-current={active ? "page" : undefined}
      class={[
        "flex min-h-13 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-semibold",
        active ? "text-text" : "text-muted",
      ]}
    >
      <span
        class={[
          "relative flex h-7 w-13 items-center justify-center rounded-full",
          active && "bg-accent-soft text-accent",
        ]}
      >
        <Icon class="size-5" aria-hidden="true" />
        {#if badge}
          <Badge
            variant="solid"
            tone={badge.tone}
            size="sm"
            class="absolute -top-1 right-1.5"
            aria-hidden="true">{badge.count}</Badge
          >
        {/if}
      </span>
      {$content[tab.label]}{#if badge}<span class="sr-only">, {badge.count} {badge.label}</span
        >{/if}
    </a>
  {/each}
</nav>
