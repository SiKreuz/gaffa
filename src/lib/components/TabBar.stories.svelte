<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { atPath } from "#lib/testing/fixtures.js";

  import TabBar from "./TabBar.svelte";

  const { Story } = defineMeta({ title: "Components/TabBar", component: TabBar });
</script>

<Story
  name="Contacts"
  parameters={atPath("/contacts/1", "editor")}
  play={async ({ canvas }) => {
    for (const name of ["Gigs", "Touren", "Songs", "Adressen", "Mehr"]) {
      await expect(canvas.getByRole("link", { name })).toBeVisible();
    }
    await expect(canvas.getByRole("link", { name: "Adressen" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="Settings"
  parameters={atPath("/settings", "editor")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Mehr" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>
