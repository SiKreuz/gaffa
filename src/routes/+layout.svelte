<script lang="ts">
  import "../app.css";
  import NotSavedNotice from "#lib/components/NotSavedNotice.svelte";
  import Sidebar from "#lib/components/Sidebar.svelte";
  import SkipLink from "#lib/components/SkipLink.svelte";
  import TabBar from "#lib/components/TabBar.svelte";
  import LocaleProvider from "#lib/i18n/components/LocaleProvider.svelte";
  import { brandProperties } from "#lib/settings/brandColor.js";

  let { data, children } = $props();

  $effect(() => {
    for (const [name, value] of brandProperties(data.branding.brandColor)) {
      document.documentElement.style.setProperty(name, value);
    }
  });
</script>

<svelte:head>
  <title>Gaffa</title>
</svelte:head>

<LocaleProvider locale={data.locale}>
  {#if data.user}
    <SkipLink />
  {/if}
  <div class={data.user && "lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]"}>
    {#if data.user}
      <div class="sticky top-0 hidden h-dvh lg:block print:hidden">
        <Sidebar
          user={data.user}
          bandName={data.branding.bandName}
          logoVersion={data.branding.logoVersion}
          overdue={data.overdueTasks}
          dueFollowUps={data.dueFollowUps}
          unansweredOffers={data.unansweredOffers}
          accountUrl={data.accountUrl}
        />
      </div>
    {/if}
    <main
      id="main"
      tabindex="-1"
      class={[
        "mx-auto w-full max-w-6xl px-4 py-6 outline-none sm:px-6 sm:py-10 print:max-w-none print:p-0",
        data.user && "pb-28 lg:px-10 lg:pb-10",
      ]}
    >
      {@render children()}
    </main>
  </div>

  {#if data.user}
    <div class="fixed inset-x-0 bottom-0 z-30 lg:hidden print:hidden">
      <TabBar
        overdue={data.overdueTasks}
        dueFollowUps={data.dueFollowUps}
        unansweredOffers={data.unansweredOffers}
      />
    </div>
  {/if}

  <NotSavedNotice />
</LocaleProvider>
