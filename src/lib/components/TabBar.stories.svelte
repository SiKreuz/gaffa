<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { atPath } from "#lib/testing/roles.js";

  import TabBar from "./TabBar.svelte";

  const { Story } = defineMeta({ title: "Components/TabBar", component: TabBar });

  const de = getIntlayer("TabBar", "de");
</script>

<Story
  name="Venue"
  parameters={atPath("/venues/1", "viewer")}
  play={async ({ canvas }) => {
    for (const name of [de.gigs, de.tours, de.songs, de.venues, de.more]) {
      await expect(canvas.getByRole("link", { name })).toBeVisible();
    }
    await expect(canvas.queryByRole("link", { name: de.tasks })).toBeNull();
    await expect(canvas.getByRole("link", { name: de.venues })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="EditorVenue"
  parameters={atPath("/venues/1", "editor")}
  play={async ({ canvas }) => {
    for (const name of [de.gigs, de.tasks, de.tours, de.songs, de.more]) {
      await expect(canvas.getByRole("link", { name })).toBeVisible();
    }
    await expect(canvas.queryByRole("link", { name: de.venues })).toBeNull();
    await expect(canvas.getByRole("link", { name: de.more })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="Settings"
  parameters={atPath("/settings", "editor")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.more })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="WithOverdueTasks"
  args={{ overdue: 3 }}
  parameters={atPath("/tasks", "editor")}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: new RegExp(`^${de.tasks}\\s*, 3 ${de.overdue}$`, "u") }),
    ).toHaveAttribute("aria-current", "page");
  }}
/>
