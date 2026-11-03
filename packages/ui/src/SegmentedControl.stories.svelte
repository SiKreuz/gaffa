<script module lang="ts">
  import { Moon, Sun } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import SegmentedControl from "./SegmentedControl.svelte";
  import SegmentedItem from "./SegmentedItem.svelte";

  const { Story } = defineMeta({ title: "UI/SegmentedControl" });
</script>

<Story
  name="Buttons"
  args={{ onpick: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    const group = canvas.getByRole("group", { name: "Design" });
    await expect(group).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Hell" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Dunkel" }));
    await expect(args.onpick).toHaveBeenCalledOnce();
  }}
>
  {#snippet template(args)}
    <SegmentedControl label="Design">
      <SegmentedItem active><Sun />Hell</SegmentedItem>
      <SegmentedItem active={false} onclick={args.onpick}><Moon />Dunkel</SegmentedItem>
    </SegmentedControl>
  {/snippet}
</Story>

<Story
  name="Links"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Ansicht" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Liste" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: "Kalender" })).not.toHaveAttribute(
      "aria-current",
    );
  }}
>
  <SegmentedControl as="nav" label="Ansicht" size="md">
    <SegmentedItem href="?view=list" active>Liste</SegmentedItem>
    <SegmentedItem href="?view=calendar" active={false}>Kalender</SegmentedItem>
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
    <SegmentedControl label="Sprache" tone="side">
      <SegmentedItem active>DE</SegmentedItem>
      <SegmentedItem active={false}>EN</SegmentedItem>
    </SegmentedControl>
  </div>
</Story>
