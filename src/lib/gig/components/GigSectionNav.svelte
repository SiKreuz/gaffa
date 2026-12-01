<script lang="ts">
  import ScrollRow from "@gaffa/ui/ScrollRow.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { activeSection, gigSectionGroups, groupOf, sectionOrder } from "../sections";
  import type { GigSectionId } from "../sections";

  let {
    filled,
    active = $bindable(null),
  }: { filled: GigSectionId[]; active?: GigSectionId | null } = $props();

  const content = useIntlayer("GigSectionNav");

  const activeGroup = $derived(groupOf(active));

  function spy() {
    let frame = 0;
    function update() {
      frame = 0;
      const root = document.documentElement;
      const tops = sectionOrder.flatMap((id) => {
        const target = document.querySelector(`#${id}`);
        return target ? [{ id, top: target.getBoundingClientRect().top }] : [];
      });
      const atBottom = globalThis.innerHeight + globalThis.scrollY >= root.scrollHeight - 2;
      active = activeSection(tops, globalThis.innerHeight * 0.3, atBottom) ?? active;
    }
    function schedule() {
      frame ||= globalThis.requestAnimationFrame(update);
    }
    globalThis.addEventListener("scroll", schedule, { passive: true });
    globalThis.addEventListener("resize", schedule, { passive: true });
    schedule();
    return () => {
      globalThis.removeEventListener("scroll", schedule);
      globalThis.removeEventListener("resize", schedule);
      globalThis.cancelAnimationFrame(frame);
    };
  }

  function jump(event: MouseEvent, id: string) {
    const target = document.querySelector(`#${id}`);
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ block: "start" });
    }
  }
</script>

<div
  {@attach spy}
  class="sticky top-0 z-10 -mx-4 bg-bg/90 px-4 py-2 backdrop-blur-md sm:-mx-6 sm:px-6 xl:top-10 xl:mx-0 xl:bg-transparent xl:p-0 xl:backdrop-blur-none print:hidden"
>
  <nav aria-label={$content.groupsLabel} class="xl:hidden">
    <ScrollRow as="ul">
      {#each gigSectionGroups as group (group.id)}
        <li>
          <a
            href="#group-{group.id}"
            aria-current={activeGroup === group.id ? "location" : undefined}
            onclick={(event) => jump(event, `group-${group.id}`)}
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

  <nav aria-label={$content.onThisPage} class="hidden flex-col gap-3 xl:flex">
    <p class="px-2.5 text-xs font-semibold tracking-wider text-muted uppercase">
      {$content.onThisPage}
    </p>
    {#each gigSectionGroups as group (group.id)}
      <div class="flex flex-col gap-0.5">
        <p class="px-2.5 text-xs font-semibold text-muted">{$content.groups[group.id].title}</p>
        <ul class="flex flex-col">
          {#each group.sections as section (section)}
            {@const isFilled = filled.includes(section)}
            <li>
              <a
                href="#{section}"
                aria-current={active === section ? "location" : undefined}
                onclick={(event) => jump(event, section)}
                class={[
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm",
                  active === section
                    ? "bg-accent-soft font-semibold text-text"
                    : "text-muted hover:text-text",
                ]}
              >
                <span
                  class={[
                    "size-2 shrink-0 rounded-full",
                    isFilled ? "bg-accent" : "border-[1.5px] border-border",
                  ]}
                  aria-hidden="true"
                ></span>
                {$content.sections[section]}{#if !isFilled}<span class="sr-only"
                    >, {$content.empty}</span
                  >{/if}
              </a>
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </nav>
</div>
