<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gigorga/ui/Button.svelte";
  import { ChevronRight, LogOut, Rss, SlidersHorizontal, UserCog } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ThemeToggle from "#lib/components/ThemeToggle.svelte";
  import LanguageToggle from "#lib/i18n/components/LanguageToggle.svelte";
  import { initials } from "#lib/navigation.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data } = $props();

  const content = useIntlayer("MorePage");

  const subscription = { href: resolve("/calendar"), label: "calendar", icon: Rss } as const;
  const settings = {
    href: resolve("/settings"),
    label: "settings",
    icon: SlidersHorizontal,
  } as const;
  const admin = { href: resolve("/users"), label: "users", icon: UserCog } as const;
</script>

<svelte:head>
  <title>{$content.title} · GigOrga</title>
</svelte:head>

<div class="mx-auto flex max-w-lg flex-col gap-6">
  <h1 class="text-3xl font-bold tracking-tight">{$content.title}</h1>

  {#if data.user}
    <section aria-label={$content.signedInAs} class="flex items-center gap-4 card p-4">
      <span
        class="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent-soft font-bold text-accent"
        aria-hidden="true">{initials(data.user.name, data.user.email)}</span
      >
      <span class="flex min-w-0 flex-col">
        <span class="truncate font-semibold">{data.user.name || data.user.email}</span>
        <span class="truncate text-sm text-muted"
          >{$content.role[data.user.role]} · {data.user.email}</span
        >
      </span>
    </section>
  {/if}

  <section aria-labelledby="appearance" class="flex flex-col gap-2">
    <h2 id="appearance" class="px-1 text-xs font-semibold tracking-wider text-muted uppercase">
      {$content.appearance}
    </h2>
    <ThemeToggle />
    <LanguageToggle />
    <p class="px-1 text-sm text-muted">{$content.systemHint}</p>
  </section>

  <nav aria-label={$content.morePages} class="card px-3">
    <ul class="divide-y divide-border">
      {#each allowed("manageUsers") ? [subscription, settings, admin] : [subscription, settings] as link (link.href)}
        {@const Icon = link.icon}
        <li>
          <a href={link.href} class="flex min-h-13 items-center gap-3 px-1 font-medium">
            <Icon class="size-5 text-muted" aria-hidden="true" />
            <span class="flex-1">{$content[link.label]}</span>
            <ChevronRight class="size-4 text-muted" aria-hidden="true" />
          </a>
        </li>
      {/each}
    </ul>
  </nav>

  <form method="POST" action="{resolve('/login')}?/logout">
    <Button type="submit" variant="danger" size="xl" class="w-full">
      <LogOut />
      {$content.signOut}
    </Button>
  </form>
</div>
