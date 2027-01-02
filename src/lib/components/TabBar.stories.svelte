<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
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
  name="Editor"
  parameters={atPath("/", "booking")}
  play={async ({ canvas }) => {
    const names = canvas.getAllByRole("link").map((link) => link.textContent.trim());
    await expect(names).toStrictEqual(
      [de.gigs, de.tasks, de.booking, de.finances, de.more].map(String),
    );
    await expect(canvas.getByRole("link", { name: de.gigs })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="Viewer"
  parameters={atPath("/", "viewer")}
  play={async ({ canvas }) => {
    const names = canvas.getAllByRole("link").map((link) => link.textContent.trim());
    await expect(names).toStrictEqual(
      [de.gigs, de.rehearsals, de.calendar, de.finances, de.more].map(String),
    );
  }}
/>

<Story
  name="Crew"
  parameters={atPath("/", "crew")}
  play={async ({ canvas }) => {
    const names = canvas.getAllByRole("link").map((link) => link.textContent.trim());
    await expect(names).toStrictEqual([de.gigs, de.calendar, de.finances, de.more].map(String));
  }}
/>

<Story
  name="CrewFinances"
  parameters={atPath("/finances", "crew")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.finances })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="CrewCalendar"
  parameters={atPath("/calendar", "crew")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.calendar })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: de.more })).not.toHaveAttribute("aria-current");
  }}
/>

<Story
  name="Rehearsals"
  parameters={atPath("/rehearsals", "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.rehearsals })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: de.more })).not.toHaveAttribute("aria-current");
  }}
/>

<Story
  name="BookingForViewers"
  parameters={atPath("/booking", "viewer")}
  play={async ({ canvas }) => {
    for (const link of canvas.getAllByRole("link")) {
      await expect(link).not.toHaveAttribute("aria-current");
    }
  }}
/>

<Story
  name="ViewerCalendar"
  parameters={atPath("/calendar", "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.calendar })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: de.more })).not.toHaveAttribute("aria-current");
  }}
/>

<Story
  name="CalendarUnderMore"
  parameters={atPath("/calendar", "booking")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.more })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="VenueUnderMore"
  parameters={atPath("/venues/1", "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.more })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="TourUnderMore"
  parameters={atPath("/tours/1", "booking")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.more })).toHaveAttribute(
      "aria-current",
      "page",
    );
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
    await expect(canvas.queryByRole("link", { name: nav.songs })).toBeNull();
  }}
/>

<Story
  name="Settings"
  parameters={atPath("/settings", "booking")}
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
  parameters={atPath("/finances", "booking")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: en.mainNavigation })).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.finances })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="WithOverdueTasks"
  args={{ overdue: 3 }}
  parameters={atPath("/tasks", "booking")}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: new RegExp(`^${de.tasks}\\s*, 3 ${de.overdue}$`, "u") }),
    ).toHaveAttribute("aria-current", "page");
  }}
/>

<Story
  name="WithDueFollowUps"
  args={{ dueFollowUps: 2 }}
  parameters={atPath("/booking", "booking")}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: new RegExp(`^${de.booking}\\s*, 2 ${de.due}$`, "u") }),
    ).toHaveAttribute("aria-current", "page");
  }}
/>

<Story
  name="WithUnansweredOffers"
  args={{ unansweredOffers: 2 }}
  parameters={atPath("/calendar", "crew")}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: new RegExp(`^${de.gigs}\\s*, 2 ${de.unanswered}$`, "u") }),
    ).toHaveAttribute("href", "/");
  }}
/>
