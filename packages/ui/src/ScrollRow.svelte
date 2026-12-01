<script lang="ts">
  import type { Snippet } from "svelte";

  import { edgeMask, revealCurrent, scrollRow } from "./scrollRow.js";
  import type { ScrollRowVariants } from "./scrollRow.js";

  let {
    as = "div",
    gap,
    wrap,
    class: className,
    trackClass,
    children,
  }: ScrollRowVariants & {
    as?: "div" | "ul";
    class?: string;
    trackClass?: string;
    children: Snippet;
  } = $props();

  const styles = $derived(scrollRow({ gap, wrap }));

  function fades(scroller: HTMLElement) {
    const update = () => {
      scroller.style.maskImage = edgeMask(scroller);
    };
    revealCurrent(scroller);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(scroller);
    const current = new MutationObserver(() => {
      revealCurrent(scroller);
      update();
    });
    current.observe(scroller, {
      subtree: true,
      attributeFilter: ["aria-current", "aria-pressed"],
    });
    scroller.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      current.disconnect();
      scroller.removeEventListener("scroll", update);
    };
  }
</script>

<div data-slot="scroll-row" class={styles.root({ class: className })}>
  <svelte:element this={as} class={styles.track({ class: trackClass })} {@attach fades}>
    {@render children()}
  </svelte:element>
</div>
