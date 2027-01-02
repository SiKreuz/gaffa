<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Mark from "@gaffa/ui/Mark.svelte";
  import type { PopoverTrigger } from "@gaffa/ui/popover.js";
  import Popover from "@gaffa/ui/Popover.svelte";
  import { Camera, ChevronUp, ExternalLink, LogOut, RefreshCw } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import LanguageToggle from "#lib/i18n/components/LanguageToggle.svelte";
  import { isActive, navFooter, navGroups, navMatch } from "#lib/navigation.js";
  import type { NavKey } from "#lib/navigation.js";
  import { refreshPictureSearch } from "#lib/user/account.js";
  import MemberAvatar from "#lib/user/components/MemberAvatar.svelte";
  import { shownRoles } from "#lib/user/roles.js";
  import type { AuthUser } from "#lib/user/user.types.js";

  import { navLinks } from "./navLinks";
  import ThemeToggle from "./ThemeToggle.svelte";

  let {
    user,
    bandName,
    logoVersion = null,
    overdue = 0,
    dueFollowUps = 0,
    unansweredOffers = 0,
    accountUrl = null,
  }: {
    user: AuthUser;
    bandName: string;
    logoVersion?: number | null;
    overdue?: number;
    dueFollowUps?: number;
    unansweredOffers?: number;
    accountUrl?: string | null;
  } = $props();

  const navLink = navLinks();
  const groups = $derived(navGroups(page.data.user?.roles));
  const footer = $derived(navFooter(page.data.user?.roles));

  const content = useIntlayer("Sidebar");
  const headings = $derived({ organisation: $content.organisation, library: $content.library });
  const refreshAction = $derived(
    `${resolve("/login")}${refreshPictureSearch(page.url.pathname + page.url.search)}`,
  );
  const menuItem =
    "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-left font-medium transition-colors hover:bg-surface-2";
</script>

{#snippet links(keys: NavKey[], labelledby?: string)}
  <ul class="flex flex-col gap-0.5" aria-labelledby={labelledby}>
    {#each keys as key (key)}
      {const item = $derived(navLink[key])}
      {const Icon = $derived(item.icon)}
      {const active = $derived(isActive(page.url.pathname, navMatch[key]))}
      <li>
        <a
          href={item.href}
          aria-current={active ? "page" : undefined}
          class={[
            "flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors short:h-8",
            active
              ? "bg-side-active font-semibold text-side-text"
              : "font-medium text-side-muted hover:bg-side-active/50 hover:text-side-text",
          ]}
        >
          <Icon class="size-4.5" aria-hidden="true" />
          {$content[key]}
          {#if key === "tasks" && overdue > 0}
            <Badge variant="solid" tone="danger" class="ml-auto" aria-hidden="true">
              {overdue}
            </Badge>
            <span class="sr-only">, {overdue} {$content.overdue}</span>
          {:else if key === "booking" && dueFollowUps > 0}
            <Badge variant="solid" tone="warning" class="ml-auto" aria-hidden="true">
              {dueFollowUps}
            </Badge>
            <span class="sr-only">, {dueFollowUps} {$content.due}</span>
          {:else if key === "gigs" && unansweredOffers > 0}
            <Badge variant="solid" tone="warning" class="ml-auto" aria-hidden="true">
              {unansweredOffers}
            </Badge>
            <span class="sr-only">, {unansweredOffers} {$content.unanswered}</span>
          {/if}
        </a>
      </li>
    {/each}
  </ul>
{/snippet}

<aside class="flex h-dvh flex-col gap-6 bg-side px-3 py-5 text-side-text short:gap-3 short:py-3">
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

  <nav
    aria-label={$content.mainNavigation}
    class="-mx-3 -my-1 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 py-1 short:gap-3"
  >
    {#each groups as group (group.heading)}
      {#if group.heading}
        <div class="flex flex-col gap-1.5 short:gap-1">
          <p
            id="nav-{group.heading}"
            class="px-3 text-xs font-semibold tracking-wider text-side-muted uppercase"
          >
            {headings[group.heading]}
          </p>
          {@render links(group.items, `nav-${group.heading}`)}
        </div>
      {:else}
        {@render links(group.items)}
      {/if}
    {/each}
    {#if footer.length > 0}
      <div class="mt-auto">
        {@render links(footer)}
      </div>
    {/if}
  </nav>

  <div class="flex flex-col gap-3 border-t border-side-line pt-3 short:gap-2 short:pt-2">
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
            <span class="text-xs text-side-muted">
              {shownRoles(user.roles)
                .map((role) => $content.role[role])
                .join(", ")}
            </span>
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
