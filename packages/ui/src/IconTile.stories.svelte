<script module lang="ts">
  import { CalendarX, Settings } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import IconTile from "./IconTile.svelte";

  const { Story } = defineMeta({ title: "UI/IconTile" });
</script>

<Story
  name="Sizes"
  asChild
  play={async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("[data-slot=icon-tile]")).toHaveLength(3);
  }}
>
  <div class="flex items-center gap-3">
    <IconTile size="sm"><Settings /></IconTile>
    <IconTile size="md"><Settings /></IconTile>
    <IconTile size="lg"><CalendarX /></IconTile>
  </div>
</Story>

<Story
  name="Initials"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByText("SK")).toBeVisible();
  }}
>
  <IconTile size="lg" class="font-bold">SK</IconTile>
</Story>
