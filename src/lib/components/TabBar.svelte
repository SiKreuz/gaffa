<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { CalendarDays, Menu, Music, Route, Users } from "@lucide/svelte";

  import { isActive } from "#lib/navigation.js";

  const tabs = [
    { href: resolve("/"), label: "Gigs", icon: CalendarDays, match: ["/", "/gigs"] },
    { href: resolve("/tours"), label: "Touren", icon: Route, match: ["/tours"] },
    { href: resolve("/songs"), label: "Songs", icon: Music, match: ["/songs"] },
    { href: resolve("/venues"), label: "Adressen", icon: Users, match: ["/venues", "/contacts"] },
    {
      href: resolve("/mehr"),
      label: "Mehr",
      icon: Menu,
      match: ["/mehr", "/settings", "/benutzer"],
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
          "flex h-7 w-13 items-center justify-center rounded-full",
          active && "bg-accent-soft text-accent",
        ]}
      >
        <Icon class="size-5" aria-hidden="true" />
      </span>
      {tab.label}
    </a>
  {/each}
</nav>
