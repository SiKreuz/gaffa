<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Page from "./Page.svelte";
  import PageTitle from "./PageTitle.svelte";

  const { Story } = defineMeta({ title: "UI/Page" });

  const wide = faker.lorem.words(2);
  const reading = faker.lorem.words(3);

  function box(element: Element | null | undefined) {
    return element?.getBoundingClientRect() ?? new DOMRect();
  }
</script>

<Story
  name="WidthsShareTheLeftEdge"
  asChild
  play={async ({ canvas, canvasElement }) => {
    const [widePage, readingPage] = canvasElement.querySelectorAll("[data-slot=page]");
    const container = box(canvasElement.querySelector("[data-testid=frame]"));
    await expect(box(widePage).width).toBe(container.width);
    await expect(box(readingPage).width).toBe(768);
    await expect(box(readingPage).left).toBe(box(widePage).left);
    await expect(canvas.getByRole("heading", { name: reading })).toBeVisible();
  }}
>
  <div data-testid="frame" class="flex w-[1072px] flex-col gap-8">
    <Page><PageTitle>{wide}</PageTitle></Page>
    <Page width="reading"><PageTitle>{reading}</PageTitle></Page>
  </div>
</Story>
