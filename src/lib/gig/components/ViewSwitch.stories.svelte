<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { atPath } from "#lib/testing/roles.js";

  import ViewSwitch from "./ViewSwitch.svelte";

  const { Story } = defineMeta({
    title: "Gig/ViewSwitch",
    component: ViewSwitch,
  });
</script>

<Story
  name="List"
  args={{ view: "list" }}
  parameters={atPath("/?status=option&past=1", "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Ansicht" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Liste" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: "Kalender" })).toHaveAttribute(
      "href",
      "/?status=option&view=calendar",
    );
  }}
/>

<Story
  name="Calendar"
  args={{ view: "calendar" }}
  parameters={atPath("/?view=calendar&month=2026-11&status=option", "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Kalender" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: "Liste" })).toHaveAttribute(
      "href",
      "/?status=option",
    );
  }}
/>
