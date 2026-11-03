<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import RouteButton from "./RouteButton.svelte";

  const { Story } = defineMeta({
    title: "Travel/RouteButton",
    component: RouteButton,
    args: { label: "Route berechnen" },
  });
</script>

<Story
  name="Default"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Route berechnen" })).toBeVisible();
  }}
/>

<Story
  name="Disabled"
  args={{ disabled: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Route berechnen" })).toBeDisabled();
  }}
/>
