<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { Eye } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import { badgeTones } from "./badge.js";
  import Badge from "./Badge.svelte";
  import { overflowing } from "./overflow.js";

  const { Story } = defineMeta({ title: "UI/Badge" });

  const iconLabel = faker.lorem.words(1);
  const removable = faker.lorem.words(2);
  const removeLabel = faker.lorem.words(3);
  const longName = faker.lorem.words(14);
</script>

<Story
  name="Soft"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByText("success")).toBeVisible();
  }}
>
  <div class="flex flex-wrap gap-2">
    {#each badgeTones as tone (tone)}
      <Badge {tone}>{tone}</Badge>
    {/each}
  </div>
</Story>

<Story
  name="SizesItsIcon"
  asChild
  play={async ({ canvas }) => {
    const icon = canvas.getByText(iconLabel).querySelector("svg");
    await expect(icon?.getBoundingClientRect().width).toBe(14);
  }}
>
  <Badge tone="neutral"><Eye />{iconLabel}</Badge>
</Story>

<Story
  name="Removable"
  args={{ onremove: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: removeLabel }));
    await expect(args.onremove).toHaveBeenCalledOnce();
  }}
>
  {#snippet template(args)}
    <Badge {removeLabel} onremove={args.onremove}>{removable}</Badge>
  {/snippet}
</Story>

<Story
  name="Count"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByText("3")).toBeVisible();
  }}
>
  <div class="flex items-center gap-2 bg-surface p-2">
    <Badge variant="solid" tone="danger">3</Badge>
    <Badge variant="solid" tone="danger" size="sm">12</Badge>
  </div>
</Story>

<Story
  name="LongTextOnAPhone"
  asChild
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(longName)).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
>
  <Badge tone="neutral">{longName}</Badge>
</Story>
