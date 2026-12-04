<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import MetaItem from "./MetaItem.svelte";
  import MetaLine from "./MetaLine.svelte";

  const { Story } = defineMeta({ title: "UI/MetaLine" });

  const parts = Array.from({ length: 8 }, () => faker.lorem.words(2));
  const title = faker.lorem.words(3);
  const venue = faker.lorem.words(12);
  const longPart = faker.lorem.words(16);

  function leftOf(element: Element) {
    return element.getBoundingClientRect().left;
  }

  function lineStarts(items: Element[]) {
    const tops = items.map((item) => item.getBoundingClientRect().top);
    return items.filter((_, index) => index === 0 || (tops[index] ?? 0) > (tops[index - 1] ?? 0));
  }
</script>

<Story
  name="Wraps"
  asChild
  play={async ({ canvas, canvasElement }) => {
    for (const part of parts) {
      await expect(canvas.getByText(part)).toBeVisible();
    }
    const line = canvasElement.querySelector("[data-slot=meta-line]");
    const items = [...canvasElement.querySelectorAll("[data-slot=meta-item]")];
    const starts = lineStarts(items);
    await expect(starts.length).toBeGreaterThan(1);
    for (const start of starts) {
      await expect(leftOf(start)).toBeLessThan(leftOf(line!));
    }
  }}
>
  <div class="w-56">
    <MetaLine>
      {#each parts as part (part)}
        <MetaItem>{part}</MetaItem>
      {/each}
    </MetaLine>
  </div>
</Story>

<Story
  name="Truncated"
  asChild
  play={async ({ canvasElement }) => {
    const line = canvasElement.querySelector<HTMLElement>("[data-slot=meta-line]");
    await expect(line?.clientHeight).toBeLessThan(30);
    await expect(line).toHaveAttribute("title", `${title} · ${venue}`);
    const [first, second] = line?.querySelectorAll("[data-slot=meta-item]") ?? [];
    await expect(getComputedStyle(first!, "::before").display).toBe("none");
    await expect(getComputedStyle(second!, "::before").marginRight).toBe("4px");
  }}
>
  <div class="w-56">
    <MetaLine truncate>
      <MetaItem>{title}</MetaItem>
      <MetaItem>{venue}</MetaItem>
    </MetaLine>
  </div>
</Story>

<Story
  name="WrappedPartKeepsItsIndent"
  asChild
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(longPart)).toBeVisible();
    const line = canvasElement.querySelector("[data-slot=meta-line]");
    const range = document.createRange();
    range.selectNodeContents(canvas.getByText(longPart));
    const lines = [...range.getClientRects()];
    await expect(lines.length).toBeGreaterThan(1);
    for (const rect of lines) {
      await expect(rect.left).toBeGreaterThanOrEqual((line?.getBoundingClientRect().left ?? 0) - 1);
    }
  }}
>
  <div class="w-48">
    <MetaLine>
      <MetaItem>{longPart}</MetaItem>
      <MetaItem>{title}</MetaItem>
    </MetaLine>
  </div>
</Story>
