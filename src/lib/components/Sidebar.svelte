<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Mark from "@gaffa/ui/Mark.svelte";
  import {
    Building2,
    CalendarDays,
    Drum,
    ListChecks,
    LogOut,
    MicVocal,
    Music,
    Route,
    SlidersHorizontal,
    UserCog,
  } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import LanguageToggle from "#lib/i18n/components/LanguageToggle.svelte";
  import { isActive } from "#lib/navigation.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import MemberAvatar from "#lib/user/components/MemberAvatar.svelte";
  import type { AuthUser } from "#lib/user/user.types.js";

  import ThemeToggle from "./ThemeToggle.svelte";

  let {
    user,
    bandName,
    logoVersion = null,
    overdue = 0,
  }: { user: AuthUser; bandName: string; logoVersion?: number | null; overdue?: number } = $props();

  type NavLink = {
    href: string;
    label:
      | "gigs"
      | "calendar"
      | "tasks"
      | "rehearsals"
      | "tours"
      | "songs"
      | "venues"
      | "settings"
      | "users";
    icon: typeof CalendarDays;
    match: string[];
    tasks?: boolean;
  };

  const gigs: NavLink = {
    href: resolve("/"),
    label: "gigs",
    icon: MicVocal,
    match: ["/", "/gigs"],
  };
  const calendar: NavLink = {
    href: resolve("/calendar"),
    label: "calendar",
    icon: CalendarDays,
    match: ["/calendar"],
  };
  const tasks: NavLink = {
    href: resolve("/tasks"),
    label: "tasks",
    icon: ListChecks,
    match: ["/tasks"],
    tasks: true,
  };
  const rest: NavLink[] = [
    { href: resolve("/rehearsals"), label: "rehearsals", icon: Drum, match: ["/rehearsals"] },
    { href: resolve("/tours"), label: "tours", icon: Route, match: ["/tours"] },
    { href: resolve("/songs"), label: "songs", icon: Music, match: ["/songs"] },
    { href: resolve("/venues"), label: "venues", icon: Building2, match: ["/venues"] },
  ];
  const main = $derived(
    allowed("edit") ? [gigs, calendar, tasks, ...rest] : [gigs, calendar, ...rest],
  );
  const settings: NavLink[] = [
    {
      href: resolve("/settings"),
      label: "settings",
      icon: SlidersHorizontal,
      match: ["/settings"],
    },
  ];
  const admin: NavLink[] = [
    { href: resolve("/users"), label: "users", icon: UserCog, match: ["/users"] },
  ];

  const content = useIntlayer("Sidebar");
</script>

{#snippet links(items: NavLink[])}
  <ul class="flex flex-col gap-0.5">
    {#each items as item (item.href)}
      {@const Icon = item.icon}
      {@const active = isActive(page.url.pathname, item.match)}
      <li>
        <a
          href={item.href}
          aria-current={active ? "page" : undefined}
          class={[
            "flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors",
            active
              ? "bg-side-active font-semibold text-side-text"
              : "font-medium text-side-muted hover:bg-side-active/50 hover:text-side-text",
          ]}
        >
          <Icon class="size-4.5" aria-hidden="true" />
          {$content[item.label]}
          {#if item.tasks && overdue > 0}
            <Badge variant="solid" tone="danger" class="ml-auto" aria-hidden="true">{overdue}</Badge
            >
            <span class="sr-only">, {overdue} {$content.overdue}</span>
          {/if}
        </a>
      </li>
    {/each}
  </ul>
{/snippet}

<aside class="flex h-dvh flex-col gap-6 bg-side px-3 py-5 text-side-text">
  <a
    href={resolve("/")}
    class="flex min-w-0 items-start gap-2.5 px-3 text-base leading-snug font-bold tracking-tight"
  >
    {#if logoVersion === null}
      <Mark size="sm" class="mt-px" />
      <span class="min-w-0 wrap-break-word">{bandName}</span>
    {:else}
      <img
        src="{resolve('/branding/logo')}?v={logoVersion}"
        alt={bandName}
        class="max-h-10 max-w-48 object-contain"
      />
    {/if}
  </a>

  <nav aria-label={$content.mainNavigation} class="flex flex-1 flex-col gap-6">
    {@render links(main)}
    <div class="mt-auto">
      {@render links(allowed("manageUsers") ? [...settings, ...admin] : settings)}
    </div>
  </nav>

  <div class="flex flex-col gap-3 border-t border-side-line pt-3">
    <div class="grid grid-cols-[1fr_auto] gap-2">
      <ThemeToggle compact tone="side" />
      <LanguageToggle compact tone="side" />
    </div>
    <div class="flex items-center gap-3 px-1">
      <MemberAvatar member={user} tone="side" />
      <span class="flex min-w-0 flex-1 flex-col">
        <span class="truncate text-sm font-semibold">{user.name || user.email}</span>
        <span class="text-xs text-side-muted">{$content.role[user.role]}</span>
      </span>
      <form method="POST" action="{resolve('/login')}?/logout">
        <button
          type="submit"
          class="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-side-muted transition-colors hover:bg-side-active hover:text-side-text"
          aria-label={$content.signOut}
          title={$content.signOut}
        >
          <LogOut class="size-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  </div>
</aside>
