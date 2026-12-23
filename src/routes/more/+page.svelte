<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Page from "@gaffa/ui/Page.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { ChevronRight, LogOut } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { navLinks } from "#lib/components/navLinks.js";
  import ThemeToggle from "#lib/components/ThemeToggle.svelte";
  import LanguageToggle from "#lib/i18n/components/LanguageToggle.svelte";
  import { moreGroups, navFooter } from "#lib/navigation.js";
  import type { NavKey } from "#lib/navigation.js";
  import ProfileCard from "#lib/user/components/ProfileCard.svelte";

  let { data } = $props();

  const content = useIntlayer("MorePage");

  const pages = navLinks();
  const groups = $derived(moreGroups(data.user?.roles));
  const footer = $derived(navFooter(data.user?.roles));
  const headings = $derived({ organisation: $content.organisation, library: $content.library });
</script>

{#snippet links(keys: NavKey[])}
  <Card as="ul" divided class="px-3">
    {#each keys as key (key)}
      {const Icon = $derived(pages[key].icon)}
      <li>
        <a href={pages[key].href} class="flex min-h-13 items-center gap-3 px-1 font-medium">
          <Icon class="size-5 text-muted" aria-hidden="true" />
          <span class="flex-1">{$content.pages[key]}</span>
          <ChevronRight class="size-4 text-muted" aria-hidden="true" />
        </a>
      </li>
    {/each}
  </Card>
{/snippet}

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<Page width="reading">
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

  {#if groups.length > 0 || footer.length > 0}
    <nav aria-label={$content.morePages} class="flex flex-col gap-6">
      {#each groups as group (group.heading)}
        {#if group.heading}
          <section aria-labelledby="more-{group.heading}" class="flex flex-col gap-2">
            <h2
              id="more-{group.heading}"
              class="px-1 text-xs font-semibold tracking-wider text-muted uppercase"
            >
              {headings[group.heading]}
            </h2>
            {@render links(group.items)}
          </section>
        {:else}
          {@render links(group.items)}
        {/if}
      {/each}
      {#if footer.length > 0}
        {@render links(footer)}
      {/if}
    </nav>
  {/if}

  <form method="POST" action="{resolve('/login')}?/logout">
    <Button type="submit" variant="danger" size="xl" class="w-full">
      <LogOut />
      {$content.signOut}
    </Button>
  </form>
</Page>
