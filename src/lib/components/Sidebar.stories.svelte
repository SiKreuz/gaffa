<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { atPath, buildAuthUser } from "#lib/testing/roles.js";

  import Sidebar from "./Sidebar.svelte";

  const user = buildAuthUser("editor");
  const en = getIntlayer("Sidebar", "en");

  const { Story } = defineMeta({
    title: "Components/Sidebar",
    component: Sidebar,
    args: { user },
  });
</script>

<Story
  name="Editor"
  parameters={atPath("/venues/3", "editor")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Venues" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: "Gigs" })).not.toHaveAttribute("aria-current");
    await expect(canvas.getByRole("link", { name: "Einstellungen" })).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "Benutzer" })).toBeNull();
    await expect(canvas.getByText(user.name)).toBeVisible();
    await expect(canvas.getByText("Bearbeiten")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Abmelden" })).toBeVisible();
    await expect(canvas.getByRole("group", { name: "Darstellung" })).toBeVisible();
  }}
/>

<Story
  name="Admin"
  parameters={atPath("/gigs/1", "admin")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Gigs" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: "Benutzer" })).toBeVisible();
  }}
/>

<Story
  name="WithOverdueTasks"
  args={{ overdue: 3 }}
  parameters={atPath("/", "editor")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /^Gigs\s*, 3 überfällig$/u })).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  parameters={atPath("/venues/3", "editor")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: en.mainNavigation })).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.settings })).toBeVisible();
    await expect(canvas.getByText(en.role.editor)).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.signOut })).toBeVisible();
  }}
/>
