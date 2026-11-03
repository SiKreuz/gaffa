<script module lang="ts">
  import { Eye } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import { badgeTones } from "./badge.js";
  import Badge from "./Badge.svelte";

  const { Story } = defineMeta({ title: "UI/Badge" });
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
    const icon = canvas.getByText("Nur lesen").querySelector("svg");
    await expect(icon?.getBoundingClientRect().width).toBe(14);
  }}
>
  <Badge tone="neutral"><Eye />Nur lesen</Badge>
</Story>

<Story
  name="Removable"
  args={{ onremove: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Tontechnik entfernen" }));
    await expect(args.onremove).toHaveBeenCalledOnce();
  }}
>
  {#snippet template(args)}
    <Badge removeLabel="Tontechnik entfernen" onremove={args.onremove}>Tontechnik</Badge>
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
