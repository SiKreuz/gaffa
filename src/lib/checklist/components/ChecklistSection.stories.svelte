<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildChecklistItem } from "#lib/testing/checklistFixtures.js";
  import { posted } from "#lib/testing/dom.js";
  import {
    buildGigBasics,
    buildGigDeal,
    buildGigDetail,
    buildGigTravel,
  } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import ChecklistSection from "./ChecklistSection.svelte";

  const gig = buildGigDetail({
    basics: buildGigBasics({ date: "2026-11-21" }),
    travel: buildGigTravel({ cars: [] }),
    deal: buildGigDeal({ dealType: "fixedFee" }),
  });

  const doneBy = faker.person.firstName();
  const hotel = buildChecklistItem({ dueOffsetDays: -28 });
  const shirts = buildChecklistItem({ dueOffsetDays: -21, done: true, doneBy });
  const travel = buildChecklistItem({ dueOffsetDays: -21, check: "travel" });
  const guests = buildChecklistItem({ dueOffsetDays: -3 });
  const invoice = buildChecklistItem({ dueOffsetDays: 1, check: "invoice" });

  const error = faker.lorem.sentence();

  const de = getIntlayer("ChecklistSection", "de");
  const en = getIntlayer("ChecklistSection", "en");
  const row = getIntlayer("ChecklistRow", "de");
  const editor = getIntlayer("ChecklistEditor", "de");
  const toggle = getIntlayer("CollapseToggle", "de");
  const due = { de: getIntlayer("checklist", "de").due, en: getIntlayer("checklist", "en").due };

  const { Story } = defineMeta({
    title: "Checklist/ChecklistSection",
    component: ChecklistSection,
    args: {
      items: [hotel, shirts, travel, guests, invoice],
      gig,
      songCount: 8,
      today: "2026-10-28",
      errors: {},
    },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByText(de.progress({ done: 1, total: 5 }))).toBeVisible();
    await expect(canvas.getByRole("progressbar", { name: de.title })).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    await expect(
      canvas.getByRole("heading", { name: `${de.phase.preparation} 1/3` }),
    ).toBeVisible();
    await expect(canvas.getByRole("heading", { name: `${de.phase.gigWeek} 0/1` })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: `${de.phase.after} 0/1` })).toBeVisible();
    await expect(canvas.getByText(due.de.daysAgo({ days: 4 }))).toBeVisible();
    await expect(canvas.getByText(row.doneBy({ name: doneBy }))).toBeVisible();
    await expect(canvas.getByText(row.effect.invoice)).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: `${row.hint.noCar} · ${row.section.travel}` }),
    ).toBeVisible();
  }}
/>

<Story
  name="Collapsed"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: toggle.collapseTitle({ title: de.title }) }),
    );
    await expect(canvas.queryByText(hotel.label)).toBeNull();
    await expect(canvas.queryByRole("textbox", { name: de.newTask })).toBeNull();
    await expect(canvas.getByText(de.progress({ done: 1, total: 5 }))).toBeVisible();
  }}
/>

<Story
  name="Without the invoice on an unpaid gig"
  args={{ gig: { ...gig, deal: buildGigDeal({ dealType: "unpaid" }) } }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(invoice.label)).toBeNull();
    await expect(canvas.getByText(de.progress({ done: 1, total: 4 }))).toBeVisible();
  }}
/>

<Story
  name="Adding"
  play={async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: de.newTask });
    await userEvent.type(field, faker.lorem.words(2));
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: de.due }),
      de.quickDue.gigDay,
    );
    await expect(canvas.getByRole("button", { name: de.add })).toBeEnabled();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { label: error } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(error)).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByDisplayValue(hotel.label)).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: editor.removeTask({ task: guests.label }) }),
    );
    const items = posted(canvasElement, "items");
    await expect(items).toHaveLength(4);
    await expect(items).toContainEqual({
      id: hotel.id,
      label: hotel.label,
      amount: 4,
      unit: "weeksBefore",
    });
  }}
/>

<Story
  name="Empty"
  args={{ items: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.applyTemplate })).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: de.title })).toBeNull();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("heading", { name: de.title })).toBeNull();
    await expect(canvas.queryByText(hotel.label)).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.progress({ done: 1, total: 5 }))).toBeVisible();
    await expect(canvas.getByRole("heading", { name: `${en.phase.after} 0/1` })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: en.newTask })).toBeVisible();
    await expect(canvas.getByText(due.en.daysAgo({ days: 4 }))).toBeVisible();
  }}
/>
