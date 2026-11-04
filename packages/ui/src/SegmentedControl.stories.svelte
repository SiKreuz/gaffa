<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { Moon, Sun } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import SegmentedControl from "./SegmentedControl.svelte";
  import SegmentedItem from "./SegmentedItem.svelte";

  const { Story } = defineMeta({ title: "UI/SegmentedControl" });

  const group = faker.lorem.words(1);
  const active = faker.lorem.words(2);
  const inactive = faker.lorem.words(3);
  const nav = faker.lorem.words(4);
  const current = faker.lorem.words(5);
  const other = faker.lorem.words(6);
  const side = faker.lorem.words(7);
</script>

<Story
  name="Buttons"
  args={{ onpick: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("group", { name: group })).toBeVisible();
    await expect(canvas.getByRole("button", { name: active })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(canvas.getByRole("button", { name: inactive }));
    await expect(args.onpick).toHaveBeenCalledOnce();
  }}
>
  {#snippet template(args)}
    <SegmentedControl label={group}>
      <SegmentedItem active><Sun />{active}</SegmentedItem>
      <SegmentedItem active={false} onclick={args.onpick}><Moon />{inactive}</SegmentedItem>
    </SegmentedControl>
  {/snippet}
</Story>

<Story
  name="Links"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: nav })).toBeVisible();
    await expect(canvas.getByRole("link", { name: current })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: other })).not.toHaveAttribute("aria-current");
  }}
>
  <SegmentedControl as="nav" label={nav} size="md">
    <SegmentedItem href="?view=list" active>{current}</SegmentedItem>
    <SegmentedItem href="?view=calendar" active={false}>{other}</SegmentedItem>
  </SegmentedControl>
</Story>

<Story
  name="Side"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "DE" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }}
>
  <div class="bg-side p-3">
    <SegmentedControl label={side} tone="side">
      <SegmentedItem active>DE</SegmentedItem>
      <SegmentedItem active={false}>EN</SegmentedItem>
    </SegmentedControl>
  </div>
</Story>
