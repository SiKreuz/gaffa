<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Mark from "@gaffa/ui/Mark.svelte";
  import type { PopoverTrigger } from "@gaffa/ui/popover.js";
  import Popover from "@gaffa/ui/Popover.svelte";
  import {
    Building2,
    CalendarDays,
    Camera,
    ChevronUp,
    Drum,
    ExternalLink,
    Handshake,
    ListChecks,
    LogOut,
    MicVocal,
    Music,
    RefreshCw,
    Route,
    SlidersHorizontal,
    UserCog,
  } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import LanguageToggle from "#lib/i18n/components/LanguageToggle.svelte";
  import { isActive } from "#lib/navigation.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import { refreshPictureSearch } from "#lib/user/account.js";
  import MemberAvatar from "#lib/user/components/MemberAvatar.svelte";
  import type { AuthUser } from "#lib/user/user.types.js";

  import ThemeToggle from "./ThemeToggle.svelte";

  let {
    user,
    bandName,
    logoVersion = null,
    overdue = 0,
    dueFollowUps = 0,
    accountUrl = null,
  }: {
    user: AuthUser;
    bandName: string;
    logoVersion?: number | null;
    overdue?: number;
    dueFollowUps?: number;
    accountUrl?: string | null;
  } = $props();

  type NavLink = {
    href: string;
    label:
      | "gigs"
      | "booking"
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
    badge?: "tasks" | "booking";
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
    badge: "tasks",
  };
  const booking: NavLink = {
    href: resolve("/booking"),
    label: "booking",
    icon: Handshake,
    match: ["/booking"],
    badge: "booking",
  };
  const rest: NavLink[] = [
    { href: resolve("/rehearsals"), label: "rehearsals", icon: Drum, match: ["/rehearsals"] },
    { href: resolve("/tours"), label: "tours", icon: Route, match: ["/tours"] },
    { href: resolve("/songs"), label: "songs", icon: Music, match: ["/songs"] },
    { href: resolve("/venues"), label: "venues", icon: Building2, match: ["/venues"] },
  ];
  const main = $derived.by(() => {
    if (!allowed("band")) {
      return [gigs, calendar];
    }
    return allowed("edit")
      ? [gigs, booking, calendar, tasks, ...rest]
      : [gigs, booking, calendar, ...rest];
  });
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
  const refreshAction = $derived(
    `${resolve("/login")}${refreshPictureSearch(page.url.pathname + page.url.search)}`,
  );
  const menuItem =
    "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-left font-medium transition-colors hover:bg-surface-2";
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
          {#if item.badge === "tasks" && overdue > 0}
            <Badge variant="solid" tone="danger" class="ml-auto" aria-hidden="true">{overdue}</Badge
            >
            <span class="sr-only">, {overdue} {$content.overdue}</span>
          {:else if item.badge === "booking" && dueFollowUps > 0}
            <Badge variant="solid" tone="warning" class="ml-auto" aria-hidden="true"
              >{dueFollowUps}</Badge
            >
            <span class="sr-only">, {dueFollowUps} {$content.due}</span>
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
      {#if allowed("band")}
        {@render links(allowed("manageUsers") ? [...settings, ...admin] : settings)}
      {/if}
    </div>
  </nav>

  <div class="flex flex-col gap-3 border-t border-side-line pt-3">
    <div class="grid grid-cols-[1fr_auto] gap-2">
      <ThemeToggle compact tone="side" />
      <LanguageToggle compact tone="side" />
    </div>
    <Popover label={$content.profileMenu.value}>
      {#snippet trigger(attributes: PopoverTrigger)}
        <button
          {...attributes}
          class="flex w-full cursor-pointer items-center gap-3 rounded-lg px-1 py-1.5 text-left transition-colors hover:bg-side-active/50 aria-expanded:bg-side-active"
        >
          <MemberAvatar member={user} tone="side" />
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="truncate text-sm font-semibold">{user.name || user.email}</span>
            <span class="text-xs text-side-muted">{$content.role[user.role]}</span>
          </span>
          <ChevronUp class="size-4 text-side-muted" aria-hidden="true" />
        </button>
      {/snippet}
      {#if accountUrl}
        <Link href={accountUrl} external variant="quiet" class={menuItem}>
          <Camera class="size-4 text-muted" aria-hidden="true" />
          <span class="flex-1">{$content.changePicture}</span>
          <ExternalLink class="size-3.5 text-muted" aria-hidden="true" />
        </Link>
        <form method="POST" action={refreshAction}>
          <button type="submit" class={menuItem}>
            <RefreshCw class="size-4 text-muted" aria-hidden="true" />
            {$content.refreshPicture}
          </button>
        </form>
        <hr class="mx-1.5 my-1 border-border" />
      {/if}
      <form method="POST" action="{resolve('/login')}?/logout">
        <button type="submit" class={menuItem}>
          <LogOut class="size-4 text-muted" aria-hidden="true" />
          {$content.signOut}
        </button>
      </form>
    </Popover>
  </div>
</aside>
