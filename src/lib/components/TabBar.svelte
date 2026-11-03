<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import Badge from "@gigorga/ui/Badge.svelte";
  import { Building2, CalendarDays, Menu, Music, Route } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { isActive } from "#lib/navigation.js";

  let { overdue = 0 }: { overdue?: number } = $props();

  const tabs = [
    { href: resolve("/"), label: "gigs", icon: CalendarDays, match: ["/", "/gigs"], gigs: true },
    { href: resolve("/tours"), label: "tours", icon: Route, match: ["/tours"] },
    { href: resolve("/songs"), label: "songs", icon: Music, match: ["/songs"] },
    { href: resolve("/venues"), label: "venues", icon: Building2, match: ["/venues"] },
    {
      href: resolve("/more"),
      label: "more",
      icon: Menu,
      match: ["/more", "/settings", "/users"],
    },
  ] as const;

  const content = useIntlayer("TabBar");
</script>

<nav
  aria-label={$content.mainNavigation}
  class="grid grid-cols-5 border-t border-border bg-surface/90 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md"
>
  {#each tabs as tab (tab.href)}
    {@const Icon = tab.icon}
    {@const active = isActive(page.url.pathname, tab.match)}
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
        {#if "gigs" in tab && overdue > 0}
          <Badge
            variant="solid"
            tone="danger"
            size="sm"
            class="absolute -top-1 right-1.5"
            aria-hidden="true">{overdue}</Badge
          >
        {/if}
      </span>
      {$content[tab.label]}{#if "gigs" in tab && overdue > 0}<span class="sr-only"
          >, {overdue} {$content.overdue}</span
        >{/if}
    </a>
  {/each}
</nav>
