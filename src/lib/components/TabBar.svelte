<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { CalendarDays, Menu, Music, Route, Users } from "@lucide/svelte";

  import { isActive } from "#lib/navigation.js";

  let { overdue = 0 }: { overdue?: number } = $props();

  const tabs = [
    { href: resolve("/"), label: "Gigs", icon: CalendarDays, match: ["/", "/gigs"], gigs: true },
    { href: resolve("/tours"), label: "Touren", icon: Route, match: ["/tours"] },
    { href: resolve("/songs"), label: "Songs", icon: Music, match: ["/songs"] },
    { href: resolve("/venues"), label: "Adressen", icon: Users, match: ["/venues", "/contacts"] },
    {
      href: resolve("/more"),
      label: "Mehr",
      icon: Menu,
      match: ["/more", "/settings", "/users"],
    },
  ];
</script>

<nav
  aria-label="Hauptnavigation"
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
          <span
            class="absolute -top-1 right-1.5 min-w-4.5 rounded-full bg-danger px-1 text-center text-[0.65rem] leading-4.5 font-semibold text-surface tabular-nums"
            aria-hidden="true">{overdue}</span
          >
        {/if}
      </span>
      {tab.label}{#if "gigs" in tab && overdue > 0}<span class="sr-only"
          >, {overdue} überfällig</span
        >{/if}
    </a>
  {/each}
</nav>
