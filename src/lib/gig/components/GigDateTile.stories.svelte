<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import GigDateTile from "./GigDateTile.svelte";

  const { Story } = defineMeta({
    title: "Gig/GigDateTile",
    component: GigDateTile,
    args: { date: "2026-11-28" },
  });
</script>

<Story
  name="German"
  play={async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent(/Sa\s*28\s*Nov/u);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent(/Sat\s*28\s*Nov/u);
  }}
/>
