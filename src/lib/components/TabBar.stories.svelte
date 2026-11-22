<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { atPath } from "#lib/testing/roles.js";

  import TabBar from "./TabBar.svelte";

  const { Story } = defineMeta({ title: "Components/TabBar", component: TabBar });

  const de = getIntlayer("TabBar", "de");
  const en = getIntlayer("TabBar", "en");
  const nav = getIntlayer("navigation", "de");
</script>

<Story
  name="Venue"
  parameters={atPath("/venues/1", "viewer")}
  play={async ({ canvas }) => {
    for (const name of [de.gigs, de.calendar, de.tours, de.venues, de.more]) {
      await expect(canvas.getByRole("link", { name })).toBeVisible();
    }
    await expect(canvas.queryByRole("link", { name: de.tasks })).toBeNull();
    await expect(canvas.queryByRole("link", { name: de.booking })).toBeNull();
    await expect(canvas.queryByRole("link", { name: nav.songs })).toBeNull();
    await expect(canvas.getByRole("link", { name: de.venues })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="Crew"
  parameters={atPath("/", "crew")}
  play={async ({ canvas }) => {
    for (const name of [de.gigs, de.calendar, de.more]) {
      await expect(canvas.getByRole("link", { name })).toBeVisible();
    }
    for (const name of [de.booking, de.tasks, de.tours, de.venues]) {
      await expect(canvas.queryByRole("link", { name })).toBeNull();
    }
  }}
/>

<Story
  name="EditorVenue"
  parameters={atPath("/venues/1", "editor")}
  play={async ({ canvas }) => {
    const names = canvas.getAllByRole("link").map((link) => link.textContent.trim());
    await expect(names).toStrictEqual(
      [de.gigs, de.booking, de.calendar, de.tasks, de.more].map(String),
    );
    await expect(canvas.queryByRole("link", { name: nav.songs })).toBeNull();
    await expect(canvas.getByRole("link", { name: de.more })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="ToursUnderMoreForEditors"
  parameters={atPath("/tours/1", "editor")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.more })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="WithDueFollowUps"
  args={{ dueFollowUps: 2 }}
  parameters={atPath("/booking", "editor")}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: new RegExp(`^${de.booking}\\s*, 2 ${de.due}$`, "u") }),
    ).toHaveAttribute("aria-current", "page");
  }}
/>

<Story
  name="Calendar"
  parameters={atPath("/calendar", "editor")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.calendar })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: de.gigs })).not.toHaveAttribute("aria-current");
  }}
/>

<Story
  name="SongsUnderMore"
  parameters={atPath("/songs", "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.more })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="RehearsalsUnderMore"
  parameters={atPath("/rehearsals", "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.more })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  parameters={atPath("/calendar", "editor")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: en.mainNavigation })).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.calendar })).toHaveAttribute(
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
