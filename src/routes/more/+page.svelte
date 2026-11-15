<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gigorga/ui/Button.svelte";
  import Card from "@gigorga/ui/Card.svelte";
  import IconTile from "@gigorga/ui/IconTile.svelte";
  import PageTitle from "@gigorga/ui/PageTitle.svelte";
  import {
    Building2,
    ChevronRight,
    Drum,
    LogOut,
    Rss,
    SlidersHorizontal,
    UserCog,
  } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ThemeToggle from "#lib/components/ThemeToggle.svelte";
  import LanguageToggle from "#lib/i18n/components/LanguageToggle.svelte";
  import { allowed } from "#lib/user/access.svelte.js";
  import { initials } from "#lib/user/initials.js";

  let { data } = $props();

  const content = useIntlayer("MorePage");

  const rehearsals = { href: resolve("/rehearsals"), label: "rehearsals", icon: Drum } as const;
  const subscription = { href: resolve("/calendar"), label: "calendar", icon: Rss } as const;
  const settings = {
    href: resolve("/settings"),
    label: "settings",
    icon: SlidersHorizontal,
  } as const;
  const admin = { href: resolve("/users"), label: "users", icon: UserCog } as const;
  const venues = { href: resolve("/venues"), label: "venues", icon: Building2 } as const;
  const links = $derived([
    ...(allowed("edit") ? [venues] : []),
    rehearsals,
    subscription,
    settings,
    ...(allowed("manageUsers") ? [admin] : []),
  ]);
</script>

<svelte:head>
  <title>{$content.title} · GigOrga</title>
</svelte:head>

<div class="mx-auto flex max-w-lg flex-col gap-6">
  <PageTitle>{$content.title}</PageTitle>

  {#if data.user}
    <Card as="section" aria-label={$content.signedInAs} class="flex items-center gap-4 p-4">
      <IconTile size="lg" class="font-bold">{initials(data.user.name, data.user.email)}</IconTile>
      <span class="flex min-w-0 flex-col">
        <span class="truncate font-semibold">{data.user.name || data.user.email}</span>
        <span class="truncate text-sm text-muted"
          >{$content.role[data.user.role]} · {data.user.email}</span
        >
      </span>
    </Card>
  {/if}

  <section aria-labelledby="appearance" class="flex flex-col gap-2">
    <h2 id="appearance" class="px-1 text-xs font-semibold tracking-wider text-muted uppercase">
      {$content.appearance}
    </h2>
    <ThemeToggle />
    <LanguageToggle />
    <p class="px-1 text-sm text-muted">{$content.systemHint}</p>
  </section>

  <nav aria-label={$content.morePages}>
    <Card as="ul" divided class="px-3">
      {#each links as link (link.href)}
        {@const Icon = link.icon}
        <li>
          <a href={link.href} class="flex min-h-13 items-center gap-3 px-1 font-medium">
            <Icon class="size-5 text-muted" aria-hidden="true" />
            <span class="flex-1">{$content[link.label]}</span>
            <ChevronRight class="size-4 text-muted" aria-hidden="true" />
          </a>
        </li>
      {/each}
    </Card>
  </nav>

  <form method="POST" action="{resolve('/login')}?/logout">
    <Button type="submit" variant="danger" size="xl" class="w-full">
      <LogOut />
      {$content.signOut}
    </Button>
  </form>
</div>
