<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import {
    Building2,
    ChevronRight,
    Drum,
    Handshake,
    LogOut,
    Music,
    Route,
    SlidersHorizontal,
    UserCog,
  } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ThemeToggle from "#lib/components/ThemeToggle.svelte";
  import LanguageToggle from "#lib/i18n/components/LanguageToggle.svelte";
  import { allowed } from "#lib/user/access.svelte.js";
  import ProfileCard from "#lib/user/components/ProfileCard.svelte";

  let { data } = $props();

  const content = useIntlayer("MorePage");

  const rehearsals = { href: resolve("/rehearsals"), label: "rehearsals", icon: Drum } as const;
  const songs = { href: resolve("/songs"), label: "songs", icon: Music } as const;
  const settings = {
    href: resolve("/settings"),
    label: "settings",
    icon: SlidersHorizontal,
  } as const;
  const admin = { href: resolve("/users"), label: "users", icon: UserCog } as const;
  const venues = { href: resolve("/venues"), label: "venues", icon: Building2 } as const;
  const tours = { href: resolve("/tours"), label: "tours", icon: Route } as const;
  const booking = { href: resolve("/booking"), label: "booking", icon: Handshake } as const;
  const links = $derived(
    allowed("band")
      ? [
          ...(allowed("edit") ? [tours, venues] : [booking]),
          songs,
          rehearsals,
          settings,
          ...(allowed("manageUsers") ? [admin] : []),
        ]
      : [],
  );
</script>

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<div class="mx-auto flex max-w-lg flex-col gap-6">
  <PageTitle>{$content.title}</PageTitle>

  {#if data.user}
    <ProfileCard user={data.user} accountUrl={data.accountUrl} />
  {/if}

  <section aria-labelledby="appearance" class="flex flex-col gap-2">
    <h2 id="appearance" class="px-1 text-xs font-semibold tracking-wider text-muted uppercase">
      {$content.appearance}
    </h2>
    <ThemeToggle />
    <LanguageToggle />
    <p class="px-1 text-sm text-muted">{$content.systemHint}</p>
  </section>

  {#if links.length > 0}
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
  {/if}

  <form method="POST" action="{resolve('/login')}?/logout">
    <Button type="submit" variant="danger" size="xl" class="w-full">
      <LogOut />
      {$content.signOut}
    </Button>
  </form>
</div>
