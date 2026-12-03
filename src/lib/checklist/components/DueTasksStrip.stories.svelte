<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import DueTasksStrip from "./DueTasksStrip.svelte";

  const today = "2026-10-28";
  const next = {
    label: faker.lorem.words(3),
    gigTitle: faker.company.name(),
    dueDate: "2026-10-26",
  };
  const longNext = {
    label: faker.lorem.words(6),
    gigTitle: faker.lorem.words(8),
    dueDate: "2026-10-26",
  };

  const de = getIntlayer("DueTasksStrip", "de");
  const en = getIntlayer("DueTasksStrip", "en");
  const { due } = getIntlayer("checklist", "de");

  const { Story } = defineMeta({
    title: "Checklist/DueTasksStrip",
    component: DueTasksStrip,
    args: { today, due: { overdue: 3, soon: 5, next } },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.overdue({ count: 3 }))).toBeVisible();
    await expect(canvas.getByText(de.soon({ count: 5 }))).toBeVisible();
    await expect(canvas.getByText(next.label)).toBeVisible();
    await expect(canvas.getByText(new RegExp(RegExp.escape(next.gigTitle), "u"))).toBeVisible();
    await expect(canvas.getByText(new RegExp(due.daysAgo({ days: 2 }), "u"))).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.all })).toHaveAttribute("href", "/tasks");
  }}
/>

<Story
  name="OnlyLater"
  args={{ due: { overdue: 0, soon: 0, next: { ...next, dueDate: "2026-12-01" } } }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.overdue({ count: 0 }))).toBeNull();
    await expect(canvas.queryByText(de.soon({ count: 0 }))).toBeNull();
    await expect(canvas.getByText(next.label)).toBeVisible();
  }}
/>

<Story
  name="NothingOpen"
  args={{ due: { overdue: 0, soon: 0, next: null } }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("link", { name: de.all })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.overdue({ count: 3 }))).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.all })).toBeVisible();
  }}
/>

<Story
  name="LongNextTaskOnAPhoneInEnglish"
  args={{ due: { overdue: 24, soon: 6, next: longNext } }}
  globals={{ locale: "en", viewport: { value: "mobile2" } }}
  play={async ({ canvas, canvasElement }) => {
    const label = canvas.getByText(longNext.label);
    await expect(label).toBeVisible();
    await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth);
    await expect(canvas.getByText(longNext.gigTitle)).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
    const link = canvas.getByRole("link", { name: en.all }).getBoundingClientRect();
    const text = label.getBoundingClientRect();
    await expect(
      link.bottom <= text.top || link.top >= text.bottom || link.right <= text.left,
    ).toBe(true);
  }}
/>
