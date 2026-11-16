<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { atPath, buildAuthUser } from "#lib/testing/roles.js";

  import Sidebar from "./Sidebar.svelte";

  const user = buildAuthUser("editor");
  const bandName = "The Supercalifragilisticexpialidociousorchestra Collective";
  const de = getIntlayer("Sidebar", "de");
  const en = getIntlayer("Sidebar", "en");
  const theme = getIntlayer("ThemeToggle", "de");

  const { Story } = defineMeta({
    title: "Components/Sidebar",
    component: Sidebar,
    args: { user, bandName: faker.music.artist() },
  });
</script>

<Story
  name="Long band name"
  args={{ bandName }}
  parameters={atPath("/", "editor")}
  play={async ({ canvas }) => {
    const home = canvas.getByRole("link", { name: bandName });
    await expect(home.querySelector("[data-slot=mark]")).not.toBeNull();
    await expect(home).toHaveAttribute("href", "/");
    await expect(home).toBeVisible();
    const name = canvas.getByText(bandName);
    await expect(name.scrollWidth).toBeLessThanOrEqual(name.clientWidth);
  }}
>
  {#snippet template(args)}
    <div class="w-60">
      <Sidebar {...args} />
    </div>
  {/snippet}
</Story>

<Story
  name="With logo"
  args={{ bandName, logoVersion: 3 }}
  parameters={atPath("/", "editor")}
  play={async ({ canvas, canvasElement }) => {
    const logo = canvas.getByRole("img", { name: bandName });
    await expect(canvasElement.querySelector("[data-slot=mark]")).toBeNull();
    await expect(logo).toHaveAttribute("src", "/branding/logo?v=3");
    await expect(canvas.getByRole("link", { name: bandName })).toHaveAttribute("href", "/");
    await expect(canvas.queryByText(bandName)).toBeNull();
  }}
/>

<Story
  name="Editor"
  parameters={atPath("/venues/3", "editor")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.venues })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: de.gigs })).not.toHaveAttribute("aria-current");
    await expect(canvas.getByRole("link", { name: de.tasks })).toHaveAttribute("href", "/tasks");
    await expect(canvas.getByRole("link", { name: de.settings })).toBeVisible();
    await expect(canvas.queryByRole("link", { name: de.users })).toBeNull();
    await expect(canvas.getByText(user.name)).toBeVisible();
    await expect(canvas.getByText(de.role.editor)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.signOut })).toBeVisible();
    await expect(canvas.getByRole("group", { name: theme.label })).toBeVisible();
  }}
/>

<Story
  name="Admin"
  parameters={atPath("/gigs/1", "admin")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.gigs })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: de.users })).toBeVisible();
  }}
/>

<Story
  name="OnCalendar"
  parameters={atPath("/calendar", "viewer")}
  play={async ({ canvas }) => {
    const links = canvas.getAllByRole("link").map((link) => link.textContent.trim());
    await expect(links.indexOf(String(de.calendar))).toBe(links.indexOf(String(de.gigs)) + 1);
    await expect(canvas.getByRole("link", { name: de.calendar })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: de.gigs })).not.toHaveAttribute("aria-current");
  }}
/>

<Story
  name="OnRehearsals"
  parameters={atPath("/rehearsals", "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.rehearsals })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.queryByRole("link", { name: de.tasks })).toBeNull();
  }}
/>

<Story
  name="WithOverdueTasks"
  args={{ overdue: 3 }}
  parameters={atPath("/tasks", "editor")}
  play={async ({ canvas }) => {
    const tasks = canvas.getByRole("link", {
      name: new RegExp(`^${de.tasks}\\s*, 3 ${de.overdue}$`, "u"),
    });
    await expect(tasks).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: de.gigs })).not.toHaveAttribute("aria-current");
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
