<script lang="ts">
  import ScrollRow from "@gaffa/ui/ScrollRow.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { jumpTo } from "#lib/components/onThisPage.js";
  import OnThisPage from "#lib/components/OnThisPage.svelte";

  import { gigSectionGroups, groupOf } from "../sections";
  import type { GigSectionId } from "../sections";

  let {
    filled,
    active = $bindable(null),
  }: { filled: GigSectionId[]; active?: GigSectionId | null } = $props();

  const content = useIntlayer("GigSectionNav");

  const activeGroup = $derived(groupOf(active));
  const groups = $derived(
    gigSectionGroups.map((group) => ({
      title: $content.groups[group.id].title.value,
      items: group.sections.map((section) => ({
        id: section,
        label: $content.sections[section].value,
        filled: filled.includes(section),
      })),
    })),
  );
</script>

<div
  class="sticky top-0 z-10 -mx-4 bg-bg/90 px-4 py-2 backdrop-blur-md sm:-mx-6 sm:px-6 xl:top-10 xl:mx-0 xl:bg-transparent xl:p-0 xl:backdrop-blur-none print:hidden"
>
  <nav aria-label={$content.groupsLabel} class="xl:hidden">
    <ScrollRow as="ul">
      {#each gigSectionGroups as group (group.id)}
        <li>
          <a
            href="#group-{group.id}"
            aria-current={activeGroup === group.id ? "location" : undefined}
            onclick={(event) => jumpTo(event, `group-${group.id}`)}
            class={[
              "block rounded-full border px-3 py-1.5 text-sm font-medium whitespace-nowrap",
              activeGroup === group.id
                ? "border-accent bg-accent text-accent-contrast"
                : "border-border bg-surface",
            ]}
          >
            {$content.groups[group.id].title}
          </a>
        </li>
      {/each}
    </ScrollRow>
  </nav>

  <OnThisPage {groups} bind:active class="hidden xl:flex" />
</div>
