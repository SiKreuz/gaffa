<script lang="ts" generics="Id extends string">
  import { useIntlayer } from "svelte-intlayer";

  import { activeSection, jumpTo } from "./onThisPage";

  type Item = { id: Id; label: string; filled?: boolean };

  let {
    groups,
    active = $bindable(null),
    class: className,
  }: {
    groups: { title?: string; items: Item[] }[];
    active?: Id | null;
    class?: string;
  } = $props();

  const content = useIntlayer("OnThisPage");

  const ids = $derived(groups.flatMap((group) => group.items.map((item) => item.id)));

  function spy() {
    let frame = 0;
    function update() {
      frame = 0;
      const root = document.documentElement;
      const tops = ids.flatMap((id) => {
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
</script>

<nav {@attach spy} aria-label={$content.onThisPage} class={["flex flex-col gap-3", className]}>
  <p class="px-2.5 text-xs font-semibold tracking-wider text-muted uppercase">
    {$content.onThisPage}
  </p>
  {#each groups as group, index (index)}
    <div class="flex flex-col gap-0.5">
      {#if group.title}
        <p class="px-2.5 text-xs font-semibold text-muted">{group.title}</p>
      {/if}
      <ul class="flex flex-col">
        {#each group.items as item (item.id)}
          <li>
            <a
              href="#{item.id}"
              aria-current={active === item.id ? "location" : undefined}
              onclick={(event) => jumpTo(event, item.id)}
              class={[
                "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm",
                active === item.id
                  ? "bg-accent-soft font-semibold text-text"
                  : "text-muted hover:text-text",
              ]}
            >
              {#if item.filled !== undefined}
                <span
                  class={[
                    "size-2 shrink-0 rounded-full",
                    item.filled ? "bg-accent" : "border-[1.5px] border-border",
                  ]}
                  aria-hidden="true"
                ></span>
              {/if}
              <span class="min-w-0">
                {item.label}{#if item.filled === false}<span class="sr-only">
                    , {$content.empty}
                  </span>{/if}
              </span>
            </a>
          </li>
        {/each}
      </ul>
    </div>
  {/each}
</nav>
