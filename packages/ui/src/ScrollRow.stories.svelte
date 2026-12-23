<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { expect } from "storybook/test";

  import { overflowing } from "./overflow.js";
  import ScrollRow from "./ScrollRow.svelte";

  const { Story } = defineMeta({ title: "UI/ScrollRow" });

  const chips = Array.from({ length: 12 }, () => faker.lorem.words(2));
  const current = chips.at(-1) ?? "";

  function inside(child: Element, parent: Element) {
    const a = child.getBoundingClientRect();
    const b = parent.getBoundingClientRect();
    return a.left >= b.left - 1 && a.right <= b.right + 1;
  }
</script>

<Story
  name="ScrollsOnAPhone"
  asChild
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas, canvasElement }) => {
    const scroller = canvasElement.querySelector<HTMLElement>("[data-slot=scroll-row] > *");
    await expect(scroller!.scrollWidth).toBeGreaterThan(scroller!.clientWidth);
    await expect(overflowing(canvasElement)).toEqual([]);
    await expect(inside(canvas.getByRole("link", { name: current }), scroller!)).toBe(true);
    await expect(scroller!.style.maskImage).toContain("linear-gradient");
  }}
>
  <ScrollRow>
    {#each chips as chip (chip)}
      <a
        href="#{chip}"
        aria-current={chip === current ? "page" : undefined}
        class="rounded-full border border-border px-3 py-1.5 text-sm whitespace-nowrap"
      >
        {chip}
      </a>
    {/each}
  </ScrollRow>
</Story>

<Story
  name="WrapsFromSm"
  asChild
  play={async ({ canvasElement }) => {
    const scroller = canvasElement.querySelector<HTMLElement>("[data-slot=scroll-row] > *");
    await expect(scroller!.scrollWidth).toBeLessThanOrEqual(scroller!.clientWidth);
  }}
>
  <ScrollRow wrap="sm">
    {#each chips as chip (chip)}
      <span class="rounded-full border border-border px-3 py-1.5 text-sm whitespace-nowrap">
        {chip}
      </span>
    {/each}
  </ScrollRow>
</Story>
