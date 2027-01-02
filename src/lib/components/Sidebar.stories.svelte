<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { atPath, buildAuthUser } from "#lib/testing/roles.js";

  import Sidebar from "./Sidebar.svelte";

  const user = buildAuthUser("logistics", "booking");
  const bandName = "The Supercalifragilisticexpialidociousorchestra Collective";
  const de = getIntlayer("Sidebar", "de");
  const en = getIntlayer("Sidebar", "en");
  const theme = getIntlayer("ThemeToggle", "de");
  const accountUrl = `${faker.internet.url({ appendSlash: false })}/settings/account`;
  const startsWith = (text: unknown) => (name: string) => name.startsWith(String(text));
  const linksIn = (list: HTMLElement | undefined) =>
    list
      ? within(list)
          .getAllByRole("link")
          .map((link) => link.textContent.trim())
      : [];
  const labels = (...keys: (keyof typeof de)[]) => keys.map((key) => String(de[key]));

  const { Story } = defineMeta({
    title: "Components/Sidebar",
    component: Sidebar,
    args: { user, bandName: faker.music.artist(), accountUrl },
  });
</script>

<Story
  name="Long band name"
  args={{ bandName }}
  parameters={atPath("/", "booking")}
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
  parameters={atPath("/", "booking")}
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
  parameters={atPath("/venues/3", "booking")}
  play={async ({ canvas }) => {
    const [upcoming] = canvas.getAllByRole("list");
    await expect(linksIn(upcoming)).toStrictEqual(
      labels("gigs", "rehearsals", "calendar", "finances"),
    );
    await expect(linksIn(canvas.getByRole("list", { name: de.organisation }))).toStrictEqual(
      labels("tasks", "booking"),
    );
    await expect(linksIn(canvas.getByRole("list", { name: de.library }))).toStrictEqual(
      labels("tours", "cars", "songs", "venues", "acts", "festivals", "contacts"),
    );
    await expect(canvas.getByRole("link", { name: de.venues })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: de.gigs })).not.toHaveAttribute("aria-current");
    await expect(canvas.getByRole("link", { name: de.tasks })).toHaveAttribute("href", "/tasks");
    await expect(canvas.getByRole("link", { name: de.acts })).toHaveAttribute("href", "/acts");
    await expect(canvas.getByRole("link", { name: de.settings })).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.connections })).toHaveAttribute(
      "href",
      "/connections",
    );
    await expect(canvas.queryByRole("link", { name: de.users })).toBeNull();
    await expect(canvas.getByText(user.name)).toBeVisible();
    await expect(canvas.getByText(`${de.role.logistics}, ${de.role.booking}`)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.signOut })).toBeNull();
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
    await expect(canvas.getByRole("list", { name: de.organisation })).toBeVisible();
  }}
/>

<Story
  name="OnCalendar"
  parameters={atPath("/calendar", "viewer")}
  play={async ({ canvas }) => {
    const [upcoming] = canvas.getAllByRole("list");
    await expect(linksIn(upcoming)).toStrictEqual(
      labels("gigs", "rehearsals", "calendar", "finances"),
    );
    await expect(canvas.queryByRole("list", { name: de.organisation })).toBeNull();
    await expect(linksIn(canvas.getByRole("list", { name: de.library }))).toStrictEqual(
      labels("tours", "cars", "songs", "venues", "acts", "festivals", "contacts"),
    );
    await expect(canvas.queryByRole("link", { name: de.booking })).toBeNull();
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
  parameters={atPath("/tasks", "booking")}
  play={async ({ canvas }) => {
    const tasks = canvas.getByRole("link", {
      name: new RegExp(`^${de.tasks}\\s*, 3 ${de.overdue}$`, "u"),
    });
    await expect(tasks).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: de.gigs })).not.toHaveAttribute("aria-current");
  }}
/>

<Story
  name="WithDueFollowUps"
  args={{ dueFollowUps: 2 }}
  parameters={atPath("/booking", "booking")}
  play={async ({ canvas }) => {
    const booking = canvas.getByRole("link", {
      name: new RegExp(`^${de.booking}\\s*, 2 ${de.due}$`, "u"),
    });
    await expect(booking).toHaveAttribute("aria-current", "page");
    await expect(booking).toHaveAttribute("href", "/booking");
  }}
/>

<Story
  name="Crew"
  args={{ user: buildAuthUser("crew") }}
  parameters={atPath("/", "crew")}
  play={async ({ canvas }) => {
    const [upcoming] = canvas.getAllByRole("list");
    await expect(linksIn(upcoming)).toStrictEqual(labels("gigs", "calendar", "finances"));
    await expect(canvas.getByRole("link", { name: de.finances })).toHaveAttribute(
      "href",
      "/finances",
    );
    await expect(canvas.queryByRole("list", { name: de.library })).toBeNull();
    for (const name of [
      de.booking,
      de.rehearsals,
      de.tours,
      de.songs,
      de.venues,
      de.acts,
      de.festivals,
      de.contacts,
      de.settings,
      de.connections,
      de.tasks,
    ]) {
      await expect(canvas.queryByRole("link", { name })).toBeNull();
    }
    await expect(canvas.getByText(de.role.crew)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  parameters={atPath("/venues/3", "booking")}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("navigation", { name: en.mainNavigation })).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.settings })).toBeVisible();
    await expect(canvas.getByRole("list", { name: en.organisation })).toBeVisible();
    await expect(canvas.getByRole("list", { name: en.library })).toBeVisible();
    await expect(canvas.getByText(`${en.role.logistics}, ${en.role.booking}`)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: startsWith(user.name) }));
    const menu = await canvas.findByRole("group", { name: en.profileMenu });
    await expect(within(menu).getByRole("button", { name: en.signOut })).toBeVisible();
    await expect(
      within(menu).getByRole("link", { name: startsWith(en.changePicture) }),
    ).toBeVisible();
  }}
/>

<Story
  name="Profile menu"
  parameters={atPath("/gigs/1", "booking")}
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: startsWith(user.name) });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    const menu = await canvas.findByRole("group", { name: de.profileMenu });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const change = within(menu).getByRole("link", { name: startsWith(de.changePicture) });
    await expect(change).toHaveAttribute("href", accountUrl);
    await expect(change).toHaveAttribute("target", "_blank");
    const refresh = within(menu).getByRole("button", { name: de.refreshPicture });
    await expect(refresh.closest("form")).toHaveAttribute(
      "action",
      "/login?/login&redirectTo=%2Fgigs%2F1",
    );
    const signOut = within(menu).getByRole("button", { name: de.signOut });
    await expect(signOut.closest("form")).toHaveAttribute("action", "/login?/logout");
  }}
/>

<Story
  name="Profile menu without Pocket ID"
  args={{ accountUrl: null }}
  parameters={atPath("/", "viewer")}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: startsWith(user.name) }));
    const menu = await canvas.findByRole("group", { name: de.profileMenu });
    await expect(within(menu).queryByRole("link")).toBeNull();
    await expect(within(menu).getAllByRole("button")).toHaveLength(1);
    await expect(within(menu).getByRole("button", { name: de.signOut })).toBeVisible();
  }}
/>

<Story
  name="Fits a laptop 800 px tall"
  args={{ user: buildAuthUser("admin"), bandName: "Krachkiste" }}
  parameters={atPath("/", "admin")}
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: de.mainNavigation });
    await expect(nav.scrollHeight).toBeLessThanOrEqual(nav.clientHeight);
    await expect(canvas.getByRole("link", { name: startsWith(de.users) })).toBeVisible();
  }}
>
  {#snippet template(args)}
    <div class="w-60">
      <Sidebar {...args} />
    </div>
  {/snippet}
</Story>

<Story
  name="WithUnansweredOffers"
  args={{ user: buildAuthUser("crew"), unansweredOffers: 2 }}
  parameters={atPath("/calendar", "crew")}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: new RegExp(`^${de.gigs}\\s*, 2 ${de.unanswered}$`, "u") }),
    ).toHaveAttribute("href", "/");
  }}
/>
