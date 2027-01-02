<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import Badge from "@gaffa/ui/Badge.svelte";
  import { Menu } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { isActive, navMatch, tabs, underMore } from "#lib/navigation.js";
  import type { TabKey } from "#lib/navigation.js";

  import { navLinks } from "./navLinks";
  import type { NavLink } from "./navLinks";

  let {
    overdue = 0,
    dueFollowUps = 0,
    unansweredOffers = 0,
  }: { overdue?: number; dueFollowUps?: number; unansweredOffers?: number } = $props();

  type Tab = NavLink & {
    label: TabKey | "more";
    match: readonly string[];
  };

  const links = navLinks();
  const visible = $derived.by((): Tab[] => {
    const roles = page.data.user?.roles;
    const more: Tab = {
      href: resolve("/more"),
      label: "more",
      icon: Menu,
      match: ["/more", ...underMore(roles)],
    };
    return [
      ...tabs(roles).map((key) => ({ ...links[key], label: key, match: navMatch[key] })),
      more,
    ];
  });

  const content = useIntlayer("TabBar");

  const badgeOf = (tab: Tab) => {
    if (tab.label === "tasks" && overdue > 0) {
      return { count: overdue, tone: "danger", label: $content.overdue.value } as const;
    }
    if (tab.label === "booking" && dueFollowUps > 0) {
      return { count: dueFollowUps, tone: "warning", label: $content.due.value } as const;
    }
    if (tab.label === "gigs" && unansweredOffers > 0) {
      return {
        count: unansweredOffers,
        tone: "warning",
        label: $content.unanswered.value,
      } as const;
    }
    return null;
  };
</script>

<nav
  aria-label={$content.mainNavigation}
  class={[
    "grid border-t border-border bg-surface/90 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md",
    {
      "grid-cols-3": visible.length === 3,
      "grid-cols-4": visible.length === 4,
      "grid-cols-5": visible.length === 5,
    },
  ]}
>
  {#each visible as tab (tab.href)}
    {const Icon = $derived(tab.icon)}
    {const active = $derived(isActive(page.url.pathname, tab.match))}
    {const badge = $derived(badgeOf(tab))}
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
            aria-hidden="true"
          >
            {badge.count}
          </Badge>
        {/if}
      </span>
      {$content[tab.label]}{#if badge}<span class="sr-only">
          , {badge.count}
          {badge.label}
        </span>{/if}
    </a>
  {/each}
</nav>
