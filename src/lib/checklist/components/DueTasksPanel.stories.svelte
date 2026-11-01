<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { buildDueItem } from "#lib/testing/checklistFixtures.js";

  import DueTasksPanel from "./DueTasksPanel.svelte";

  const today = "2026-10-28";
  const hotel = buildDueItem({ dueDate: "2026-10-24" });
  const travel = buildDueItem({
    dueDate: "2026-10-31",
    kind: "derived",
    check: "travel",
    link: { text: "Noch kein Auto ausgewählt · Fahrt", section: "travel" },
  });
  const guests = buildDueItem({ dueDate: "2026-11-02" });
  const release = { gigId: faker.string.uuid(), title: "Release-Show", date: "2026-11-21" };
  const club = { gigId: faker.string.uuid(), title: "Clubshow", date: "2026-11-05" };

  const { Story } = defineMeta({
    title: "Checklist/DueTasksPanel",
    component: DueTasksPanel,
    args: {
      today,
      due: {
        overdue: 1,
        soon: 2,
        later: 23,
        groups: [
          { ...club, items: [guests] },
          { ...release, items: [hotel, travel] },
        ],
      },
    },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Zu erledigen" })).toBeVisible();
    await expect(canvas.getByText("1 überfällig")).toBeVisible();
    await expect(canvas.getByText("2 in den nächsten 7 Tagen")).toBeVisible();
    await expect(canvas.getByText("23 weitere Aufgaben später fällig")).toBeVisible();
    await expect(canvas.getByRole("link", { name: /Release-Show/u })).toBeVisible();
    await expect(canvas.getByText("seit 4 Tagen")).toBeVisible();
    await expect(canvas.getByRole("link", { name: /Noch kein Auto/u })).toHaveAttribute(
      "href",
      expect.stringMatching(new RegExp(`/gigs/${release.gigId}#travel$`, "u")),
    );
  }}
/>

<Story
  name="Ticking keeps the item in place"
  play={async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole("button", { name: hotel.label });
    await userEvent.click(toggle);
    await expect(await canvas.findByRole("button", { name: hotel.label })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }}
/>

<Story
  name="Nothing due"
  args={{ due: { overdue: 0, soon: 0, later: 4, groups: [] } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Nichts fällig in den nächsten 7 Tagen.")).toBeVisible();
    await expect(canvas.queryByText(/überfällig/u)).toBeNull();
  }}
/>
