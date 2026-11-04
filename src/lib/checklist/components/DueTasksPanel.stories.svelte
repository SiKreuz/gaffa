<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildDueItem } from "#lib/testing/checklistFixtures.js";

  import DueTasksPanel from "./DueTasksPanel.svelte";

  const today = "2026-10-28";
  const hotel = buildDueItem({ dueDate: "2026-10-24" });
  const travel = buildDueItem({
    dueDate: "2026-10-31",
    kind: "derived",
    check: "travel",
    link: { hint: "noCar", section: "travel" },
  });
  const guests = buildDueItem({ dueDate: "2026-11-02" });
  const release = { gigId: faker.string.uuid(), title: faker.lorem.words(2), date: "2026-11-21" };
  const club = { gigId: faker.string.uuid(), title: faker.lorem.words(2), date: "2026-11-05" };

  const de = getIntlayer("DueTasksPanel", "de");
  const en = getIntlayer("DueTasksPanel", "en");
  const row = getIntlayer("ChecklistRow", "de");
  const toggle = getIntlayer("CollapseToggle", "de");
  const due = { de: getIntlayer("checklist", "de").due, en: getIntlayer("checklist", "en").due };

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
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByText(de.overdue({ count: 1 }))).toBeVisible();
    await expect(canvas.getByText(de.soon({ count: 2 }))).toBeVisible();
    await expect(canvas.getByText(de.later({ count: 23 }))).toBeVisible();
    await expect(canvas.getByRole("link", { name: new RegExp(release.title, "u") })).toBeVisible();
    await expect(canvas.getByText(due.de.daysAgo({ days: 4 }))).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: new RegExp(row.hint.noCar, "u") }),
    ).toHaveAttribute(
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
  name="Collapsed"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: toggle.collapseTitle({ title: de.title }) }),
    );
    await expect(canvas.queryByText(hotel.label)).toBeNull();
    await expect(canvas.queryByText(de.later({ count: 23 }))).toBeNull();
    await expect(canvas.getByText(de.overdue({ count: 1 }))).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: toggle.expandTitle({ title: de.title }) }),
    );
    await expect(canvas.getByText(hotel.label)).toBeVisible();
  }}
/>

<Story
  name="Nothing due"
  args={{ due: { overdue: 0, soon: 0, later: 4, groups: [] } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.nothingDue)).toBeVisible();
    await expect(canvas.queryByText(de.overdue({ count: 0 }))).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.overdue({ count: 1 }))).toBeVisible();
    await expect(canvas.getByText(en.later({ count: 23 }))).toBeVisible();
    await expect(canvas.getByText(due.en.daysAgo({ days: 4 }))).toBeVisible();
    await expect(canvas.getByText("Thu, 11/05/2026")).toBeVisible();
  }}
/>
