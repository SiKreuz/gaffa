<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Button from "@gaffa/ui/Button.svelte";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { Settings } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import SectionCard from "./SectionCard.svelte";

  const { Story } = defineMeta({ title: "Components/SectionCard" });

  const title = faker.lorem.word();
  const description = faker.lorem.words(3);
  const action = faker.lorem.word();
  const body = faker.lorem.sentence();
  const longDescription = faker.lorem.words(30);

  function edges(canvasElement: HTMLElement) {
    const heading = canvasElement.querySelector("h2, h3")?.getBoundingClientRect();
    const content = canvasElement.querySelector("[data-slot=card-body]")?.getBoundingClientRect();
    return { heading: heading ?? new DOMRect(), content: content ?? new DOMRect() };
  }
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: title })).toBeVisible();
    await expect(canvas.getByText(description)).toBeVisible();
    await expect(canvas.getByRole("button", { name: action })).toBeVisible();
  }}
>
  <SectionCard id="band" {title} icon={Settings} {description}>
    {#snippet actions()}
      <Button size="sm">{action}</Button>
    {/snippet}
    <p class="text-sm">{body}</p>
  </SectionCard>
</Story>

<Story
  name="AnnotatedOnALaptop"
  asChild
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvasElement }) => {
    const { heading, content } = edges(canvasElement);
    await expect(content.left).toBeGreaterThan(heading.right);
    await expect(content.top).toBeLessThan(heading.bottom);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
>
  <SectionCard id="band" {title} icon={Settings} description={longDescription}>
    <p class="text-sm">{body}</p>
  </SectionCard>
</Story>

<Story
  name="StackedOnAPhone"
  asChild
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvasElement }) => {
    const { heading, content } = edges(canvasElement);
    await expect(content.top).toBeGreaterThan(heading.bottom);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
>
  <SectionCard id="band" {title} icon={Settings} description={longDescription}>
    <p class="text-sm">{body}</p>
  </SectionCard>
</Story>
