<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildGigTasks } from "#lib/testing/checklistFixtures.js";
  import { buildGigSummary } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import NextGigCard from "./NextGigCard.svelte";

  const gig = buildGigSummary({
    date: "2026-11-21",
    departure: "13:00",
    getIn: "16:00",
    showTime: "21:00",
    tripKm: 459,
    net: 1240,
  });
  const nextTask = faker.lorem.words(3);
  const withTasks = {
    ...gig,
    tasks: buildGigTasks({
      done: 9,
      total: 12,
      next: { label: nextTask, dueDate: "2026-11-18" },
    }),
  };

  const de = getIntlayer("NextGigCard", "de");
  const en = getIntlayer("NextGigCard", "en");
  const checklist = getIntlayer("checklist", "de");

  const { Story } = defineMeta({
    title: "Gig/NextGigCard",
    component: NextGigCard,
    args: { gig, today: "2026-10-28" },
  });
</script>

<Story
  name="InDays"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.heading })).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: gig.title })).toHaveAttribute(
      "href",
      `/gigs/${gig.id}`,
    );
    await expect(canvas.getByText("in 24 Tagen")).toBeVisible();
    await expect(canvas.getByText("16:00")).toBeVisible();
    await expect(canvas.getByText("459 km")).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.daysheet })).toHaveAttribute(
      "href",
      `/gigs/${gig.id}/daysheet`,
    );
  }}
/>

<Story
  name="Today"
  args={{ today: "2026-11-21" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Heute")).toBeVisible();
  }}
/>

<Story
  name="WithTasks"
  args={{ gig: withTasks }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.doneOf({ done: 9, total: 12 })))).toBeVisible();
    await expect(canvas.getByRole("progressbar", { name: de.checklist })).toHaveAttribute(
      "aria-valuenow",
      "9",
    );
    await expect(canvas.getByText(nextTask)).toBeVisible();
    await expect(canvas.getByText(String(checklist.due.until({ date: "18.11." })))).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  args={{ gig: withTasks }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(String(de.doneOf({ done: 9, total: 12 })))).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ gig: withTasks }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.heading })).toBeInTheDocument();
    await expect(canvas.getByText("in 24 days")).toBeVisible();
    await expect(canvas.getByText(en.timetableKind.departure)).toBeVisible();
    await expect(canvas.getByText(String(en.doneOf({ done: 9, total: 12 })))).toBeVisible();
    await expect(canvas.getByText(en.upNext)).toBeVisible();
    await expect(canvas.getByText("≈ €1,240")).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.daysheet })).toBeVisible();
  }}
/>
